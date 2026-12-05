"""VELTRA PREMIUM operational modules (CRM, suppliers, automation, analytics, Stars finance).

This module deliberately depends on injected database/admin callbacks so it can be
unit-tested without importing the monolithic Telegram bot. It does not access or
mutate wallet balances, top-ups, transfers, or wallet UI state.
"""
from __future__ import annotations

import hashlib
import json
import logging
import re
import sqlite3
from collections import Counter
from datetime import datetime, timedelta, timezone
from typing import Any, Callable
from urllib.parse import parse_qs, urlsplit

log = logging.getLogger("veltra.enterprise")

_SEGMENTS = {"new", "prospect", "first_purchase", "returning", "active", "inactive", "vip", "custom"}
_SUPPLIER_STATUSES = {"ACTIVE", "INACTIVE"}
_ASSIGNMENT_STATUSES = {"ASSIGNED", "ACKNOWLEDGED", "PROCESSING", "DELIVERED", "FAILED", "CANCELED"}
_INTELLIGENCE_RULE_VERSION = "rfm-churn-rules-v1"


def _normalized_order_status(value: Any) -> str:
    raw = str(value or "").strip().lower()
    return raw.replace("\u200c", "").replace("\u200f", "").replace("\u200e", "").replace(" ", "").replace("-", "").replace("_", "")


def _order_status_is_canceled(value: Any) -> bool:
    return _normalized_order_status(value) in {"لغوشده", "لغو", "canceled", "cancelled"}


def _order_status_is_delivered(value: Any) -> bool:
    return _normalized_order_status(value) in {"تحویلشده", "تحویل", "delivered", "complete", "completed"}


# Historical terminal states are excluded from sales and operational queues.
# Cancellation matching intentionally tolerates Persian spacing/ZWNJ variants.
_ORDER_ELIGIBLE_SQL = "REPLACE(REPLACE(REPLACE(LOWER(TRIM(COALESCE(status,''))), '‌',''), ' ', ''), '-', '') NOT IN ('لغوشده','لغو','canceled','cancelled','بازپرداختشده','refunded')"
_ORDER_ELIGIBLE_SQL_O = "REPLACE(REPLACE(REPLACE(LOWER(TRIM(COALESCE(o.status,''))), '‌',''), ' ', ''), '-', '') NOT IN ('لغوشده','لغو','canceled','cancelled','بازپرداختشده','refunded')"
_CUSTOMER_DELIVERED_SQL = """COALESCE(payment_verified_at,'')<>'' AND COALESCE(delivered_at,'')<>''
    AND UPPER(REPLACE(REPLACE(REPLACE(TRIM(COALESCE(status,'')),'‌',''),' ',''),'-',''))
        IN ('DELIVERED','FULFILLED','COMPLETE','COMPLETED','تحویلشده','تکمیلشد','تکمیلشده')
    AND """ + _ORDER_ELIGIBLE_SQL
_AUTOMATION_RULES = {
    "paid_undelivered": ("سفارش پرداخت‌شده و تحویل‌نشده", "سفارش پرداخت‌شده‌ای که از زمان تعیین‌شده هنوز تحویل نشده است.", 30, 1440),
    "payment_exceptions": ("مغایرت پرداخت Stars", "پرداختی که برای بررسی مالی در صف است.", 15, 1440),
    "low_stock": ("موجودی رو به اتمام", "محصول فعال با موجودی کمتر یا مساوی آستانه.", 3, 100000),
    "supplier_overdue": ("تخصیص معطل تأمین‌کننده", "تخصیصی که در وضعیت باز مانده و از آستانهٔ زمانی گذشته است.", 60, 10080),
}


def _now_text(now_fn: Callable[[], str]) -> str:
    return str(now_fn())


def _int(value: Any, *, minimum: int = 0, maximum: int = 2_000_000_000, default: int | None = None) -> int:
    if isinstance(value, bool):
        raise ValueError("مقدار عددی معتبر نیست.")
    if value in (None, "") and default is not None:
        return default
    raw = str(value).strip().translate(str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "01234567890123456789"))
    if not re.fullmatch(r"[0-9]{1,12}", raw):
        raise ValueError("مقدار باید عدد صحیح باشد.")
    number = int(raw)
    if not minimum <= number <= maximum:
        raise ValueError("مقدار خارج از محدودهٔ مجاز است.")
    return number


def _text(value: Any, limit: int, *, required: bool = False) -> str:
    result = str(value or "").strip()
    if required and not result:
        raise ValueError("تکمیل این فیلد الزامی است.")
    if len(result) > limit:
        raise ValueError(f"طول متن نباید بیشتر از {limit} نویسه باشد.")
    return result


def _json_list(value: Any, limit: int, *, pattern: str | None = None) -> list[str]:
    if isinstance(value, str):
        try:
            value = json.loads(value or "[]")
        except Exception as exc:
            raise ValueError("فهرست ارسالی معتبر نیست.") from exc
    if value is None:
        value = []
    if not isinstance(value, list) or len(value) > limit:
        raise ValueError("تعداد موارد ارسالی از حد مجاز بیشتر است.")
    out: list[str] = []
    for item in value:
        value_text = str(item or "").strip()
        if not value_text:
            continue
        if len(value_text) > 64 or (pattern and not re.fullmatch(pattern, value_text)):
            raise ValueError("یکی از شناسه‌های فهرست معتبر نیست.")
        if value_text not in out:
            out.append(value_text)
    return out


def _parse_dt(value: Any) -> datetime | None:
    try:
        raw = str(value or "").strip().replace("Z", "+00:00")
        if not raw:
            return None
        parsed = datetime.fromisoformat(raw)
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=timezone.utc)
        return parsed.astimezone(timezone.utc)
    except (TypeError, ValueError, OverflowError):
        return None


def ensure_schema(db: Callable[[], Any], now_fn: Callable[[], str]) -> None:
    """Add enterprise tables using non-destructive, additive migrations only."""
    now = _now_text(now_fn)
    with db() as con:
        con.execute("""CREATE TABLE IF NOT EXISTS veltra_crm_profiles (
            user_id INTEGER PRIMARY KEY,
            segment_override TEXT NOT NULL DEFAULT '',
            tags_json TEXT NOT NULL DEFAULT '[]',
            internal_note TEXT NOT NULL DEFAULT '',
            updated_at TEXT NOT NULL,
            updated_by INTEGER NOT NULL DEFAULT 0
        )""")
        con.execute("""CREATE TABLE IF NOT EXISTS veltra_crm_notes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            admin_id INTEGER NOT NULL,
            note_text TEXT NOT NULL,
            created_at TEXT NOT NULL
        )""")
        con.execute("CREATE INDEX IF NOT EXISTS idx_veltra_crm_notes_user ON veltra_crm_notes(user_id,id DESC)")
        con.execute("""CREATE TABLE IF NOT EXISTS veltra_suppliers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            supplier_code TEXT NOT NULL UNIQUE,
            name TEXT NOT NULL,
            category_keys_json TEXT NOT NULL DEFAULT '[]',
            contact_reference TEXT NOT NULL DEFAULT '',
            status TEXT NOT NULL DEFAULT 'ACTIVE',
            internal_notes TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            created_by INTEGER NOT NULL DEFAULT 0,
            updated_by INTEGER NOT NULL DEFAULT 0
        )""")
        con.execute("CREATE INDEX IF NOT EXISTS idx_veltra_suppliers_status ON veltra_suppliers(status,name)")
        con.execute("""CREATE TABLE IF NOT EXISTS veltra_supplier_assignments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL UNIQUE,
            supplier_id INTEGER NOT NULL,
            supplier_reference TEXT NOT NULL DEFAULT '',
            status TEXT NOT NULL DEFAULT 'ASSIGNED',
            quoted_cost_toman INTEGER NOT NULL DEFAULT 0,
            actual_cost_toman INTEGER,
            notes TEXT NOT NULL DEFAULT '',
            assigned_by INTEGER NOT NULL,
            assigned_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )""")
        con.execute("CREATE INDEX IF NOT EXISTS idx_veltra_supplier_assignments_supplier ON veltra_supplier_assignments(supplier_id,status,id DESC)")
        con.execute("""CREATE TABLE IF NOT EXISTS veltra_supplier_assignment_events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            assignment_id INTEGER NOT NULL,
            order_id INTEGER NOT NULL,
            supplier_id INTEGER NOT NULL,
            old_status TEXT NOT NULL DEFAULT '',
            new_status TEXT NOT NULL,
            note TEXT NOT NULL DEFAULT '',
            actor_admin_id INTEGER NOT NULL,
            created_at TEXT NOT NULL
        )""")
        con.execute("CREATE INDEX IF NOT EXISTS idx_veltra_supplier_events_assignment ON veltra_supplier_assignment_events(assignment_id,id DESC)")
        con.execute("""CREATE TABLE IF NOT EXISTS veltra_automation_rules (
            rule_key TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            enabled INTEGER NOT NULL DEFAULT 0,
            threshold_value INTEGER NOT NULL,
            updated_at TEXT NOT NULL,
            updated_by INTEGER NOT NULL DEFAULT 0
        )""")
        con.execute("""CREATE TABLE IF NOT EXISTS veltra_automation_alert_state (
            rule_key TEXT NOT NULL,
            entity_type TEXT NOT NULL,
            entity_id TEXT NOT NULL,
            active INTEGER NOT NULL DEFAULT 1,
            last_notified_at TEXT NOT NULL DEFAULT '',
            last_value TEXT NOT NULL DEFAULT '',
            updated_at TEXT NOT NULL,
            PRIMARY KEY(rule_key,entity_type,entity_id)
        )""")
        # Additive retry metadata makes alert sends idempotent and prevents 60-second retry storms.
        alert_columns = {str(r[1]) for r in con.execute("PRAGMA table_info(veltra_automation_alert_state)").fetchall()}
        if "retry_count" not in alert_columns:
            con.execute("ALTER TABLE veltra_automation_alert_state ADD COLUMN retry_count INTEGER NOT NULL DEFAULT 0")
        if "next_retry_at" not in alert_columns:
            con.execute("ALTER TABLE veltra_automation_alert_state ADD COLUMN next_retry_at TEXT NOT NULL DEFAULT ''")
        if "last_error" not in alert_columns:
            con.execute("ALTER TABLE veltra_automation_alert_state ADD COLUMN last_error TEXT NOT NULL DEFAULT ''")
        con.execute("""CREATE TABLE IF NOT EXISTS veltra_finance_reconciliation_runs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            created_at TEXT NOT NULL,
            created_by INTEGER NOT NULL,
            result_json TEXT NOT NULL
        )""")
        con.execute("""CREATE TABLE IF NOT EXISTS veltra_stars_provider_transactions (
            transaction_id TEXT PRIMARY KEY,
            amount INTEGER NOT NULL,
            transaction_date TEXT NOT NULL DEFAULT '',
            fetched_at TEXT NOT NULL
        )""")
        con.execute("CREATE INDEX IF NOT EXISTS idx_veltra_stars_provider_amount ON veltra_stars_provider_transactions(amount,transaction_date)")
        con.execute("""CREATE TABLE IF NOT EXISTS veltra_finance_provider_state (
            id INTEGER PRIMARY KEY CHECK(id=1),
            next_offset INTEGER NOT NULL DEFAULT 0,
            history_complete INTEGER NOT NULL DEFAULT 0,
            updated_at TEXT NOT NULL DEFAULT ''
        )""")
        con.execute("INSERT OR IGNORE INTO veltra_finance_provider_state(id,next_offset,history_complete,updated_at) VALUES(1,0,0,?)", (now,))
        con.execute("""CREATE TABLE IF NOT EXISTS veltra_customer_intelligence_decisions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            decision_key TEXT NOT NULL,
            rule_version TEXT NOT NULL,
            recommended_action TEXT NOT NULL,
            evidence_json TEXT NOT NULL DEFAULT '{}',
            confidence_label TEXT NOT NULL DEFAULT 'low',
            resolution TEXT NOT NULL DEFAULT 'OBSERVED',
            admin_note TEXT NOT NULL DEFAULT '',
            actor_admin_id INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            UNIQUE(user_id,decision_key)
        )""")
        con.execute("CREATE INDEX IF NOT EXISTS idx_veltra_intelligence_decisions_user ON veltra_customer_intelligence_decisions(user_id,id DESC)")
        # Seed only disabled automation rules. Nothing is sent to customers or admins
        # until an authorized manager explicitly enables a rule.
        for key, (title, description, threshold, _maximum) in _AUTOMATION_RULES.items():
            con.execute("""INSERT OR IGNORE INTO veltra_automation_rules
                (rule_key,title,description,enabled,threshold_value,updated_at,updated_by)
                VALUES(?,?,?,0,?,?,0)""", (key, title, description, threshold, now))


def _customer_segment(paid_orders: int, last_order_at: str, joined_at: str, override: str, now: datetime) -> str:
    if override in _SEGMENTS:
        return override
    if paid_orders <= 0:
        joined = _parse_dt(joined_at)
        if joined and now - joined <= timedelta(days=7):
            return "new"
        return "prospect"
    last_order = _parse_dt(last_order_at)
    if last_order and now - last_order > timedelta(days=45):
        return "inactive"
    if paid_orders >= 5:
        return "vip"
    if last_order and now - last_order <= timedelta(days=30):
        return "active"
    if paid_orders >= 2:
        return "returning"
    return "first_purchase"


def get_crm(db: Callable[[], Any], query: str = "", segment: str = "", limit: int = 50, offset: int = 0, now_fn: Callable[[], str] | None = None) -> dict:
    """SQL-side, count-backed CRM pagination; no fixed 5,000-user preload ceiling."""
    q = _text(query, 80)
    segment = str(segment or "").strip().lower()
    if segment and segment not in _SEGMENTS:
        raise ValueError("فیلتر مشتری معتبر نیست.")
    limit = max(1, min(int(limit), 100))
    offset = max(0, min(int(offset), 2_147_483_647))
    now = _parse_dt(now_fn() if now_fn else datetime.now(timezone.utc).isoformat()) or datetime.now(timezone.utc)
    now_iso = now.isoformat()
    new_cutoff = (now - timedelta(days=7)).isoformat()
    inactive_cutoff = (now - timedelta(days=45)).isoformat()
    active_cutoff = (now - timedelta(days=30)).isoformat()
    cte = f"""WITH order_agg AS (
        SELECT user_id,
            SUM(CASE WHEN payment_verified_at IS NOT NULL AND TRIM(payment_verified_at)<>'' THEN 1 ELSE 0 END) AS paid_orders,
            SUM(CASE WHEN payment_verified_at IS NOT NULL AND TRIM(payment_verified_at)<>'' AND LOWER(TRIM(COALESCE(currency,'تومان'))) IN ('تومان','toman','irt') THEN COALESCE(price,0) ELSE 0 END) AS total_spend,
            SUM(CASE WHEN payment_verified_at IS NOT NULL AND TRIM(payment_verified_at)<>'' AND UPPER(TRIM(COALESCE(currency,'')))='XTR' THEN COALESCE(price,0) ELSE 0 END) AS total_spend_xtr,
            MAX(CASE WHEN payment_verified_at IS NOT NULL AND TRIM(payment_verified_at)<>'' THEN COALESCE(NULLIF(payment_verified_at,''),created_at) ELSE NULL END) AS last_order_at
        FROM orders WHERE {_ORDER_ELIGIBLE_SQL} GROUP BY user_id
    ), ticket_agg AS (
        SELECT COALESCE(buyer_user_id,sender_user_id) AS user_id,COUNT(*) AS ticket_count
        FROM support_tickets GROUP BY COALESCE(buyer_user_id,sender_user_id)
    ), base AS (
        SELECT u.user_id,u.username,u.first_name,u.last_name,u.joined_at,
            COALESCE(a.paid_orders,0) AS paid_orders,COALESCE(a.total_spend,0) AS total_spend,
            COALESCE(a.total_spend_xtr,0) AS total_spend_xtr,COALESCE(a.last_order_at,'') AS last_order_at,
            COALESCE(p.segment_override,'') AS segment_override,
            COALESCE(p.tags_json,'[]') AS tags_json,COALESCE(p.internal_note,'') AS internal_note,
            COALESCE(t.ticket_count,0) AS ticket_count,
            CASE
              WHEN COALESCE(p.segment_override,'') IN ('new','prospect','first_purchase','returning','active','inactive','vip','custom') THEN p.segment_override
              WHEN COALESCE(a.paid_orders,0)=0 AND julianday(u.joined_at)>=julianday(?) THEN 'new'
              WHEN COALESCE(a.paid_orders,0)=0 THEN 'prospect'
              WHEN COALESCE(a.last_order_at,'')<>'' AND julianday(a.last_order_at)<julianday(?) THEN 'inactive'
              WHEN COALESCE(a.paid_orders,0)>=5 THEN 'vip'
              WHEN COALESCE(a.last_order_at,'')<>'' AND julianday(a.last_order_at)>=julianday(?) THEN 'active'
              WHEN COALESCE(a.paid_orders,0)>=2 THEN 'returning'
              ELSE 'first_purchase' END AS segment
        FROM users u
        LEFT JOIN order_agg a ON a.user_id=u.user_id
        LEFT JOIN ticket_agg t ON t.user_id=u.user_id
        LEFT JOIN veltra_crm_profiles p ON p.user_id=u.user_id
    ) """
    filters, params = [], [new_cutoff, inactive_cutoff, active_cutoff]
    if q:
        like = f"%{q}%"
        filters.append("(CAST(user_id AS TEXT) LIKE ? OR COALESCE(username,'') LIKE ? OR COALESCE(first_name,'') LIKE ? OR COALESCE(last_name,'') LIKE ?)")
        params.extend([like, like, like, like])
    if segment:
        filters.append("segment=?")
        params.append(segment)
    where_sql = " WHERE " + " AND ".join(filters) if filters else ""
    with db() as con:
        total_users = int(con.execute("SELECT COUNT(*) FROM users").fetchone()[0] or 0)
        filtered_count = int(con.execute(cte + "SELECT COUNT(*) FROM base" + where_sql, tuple(params)).fetchone()[0] or 0)
        rows = con.execute(cte + "SELECT * FROM base" + where_sql + " ORDER BY CASE WHEN last_order_at='' THEN joined_at ELSE last_order_at END DESC,user_id DESC LIMIT ? OFFSET ?",
                           tuple(params + [limit, offset])).fetchall()
    mapped = []
    for row in rows:
        item = dict(row)
        item["paid_orders"] = int(item["paid_orders"] or 0)
        item["total_spend_toman"] = int(item.pop("total_spend") or 0)
        item["total_spend_xtr"] = int(item.pop("total_spend_xtr") or 0)
        item["last_order_at"] = str(item["last_order_at"] or "")
        try:
            tags = json.loads(str(item.pop("tags_json") or "[]"))
            item["tags"] = tags if isinstance(tags, list) else []
        except Exception:
            item["tags"] = []
        item["ticket_count"] = int(item["ticket_count"] or 0)
        item["display_name"] = " ".join(x for x in (str(item.get("first_name") or ""), str(item.get("last_name") or "")) if x).strip() or ("@" + str(item["username"]) if item.get("username") else str(item["user_id"]))
        mapped.append(item)
    return {"total_users": total_users, "filtered_count": filtered_count, "offset": offset, "limit": limit, "customers": mapped,
            "segments": {"new": "تازه‌وارد", "prospect": "بدون خرید", "first_purchase": "اولین خرید", "returning": "مشتری تکراری", "active": "فعال", "inactive": "غیرفعال", "vip": "مشتری ویژه", "custom": "دسته‌بندی دستی"}}


def get_crm_customer(db: Callable[[], Any], user_id: int) -> dict:
    uid = _int(user_id, minimum=1, maximum=9_223_372_036_854_775_807)
    with db() as con:
        profile = con.execute("SELECT user_id,segment_override,tags_json,internal_note,updated_at,updated_by FROM veltra_crm_profiles WHERE user_id=?", (uid,)).fetchone()
        user = con.execute("SELECT user_id,username,first_name,last_name,joined_at FROM users WHERE user_id=?", (uid,)).fetchone()
        notes = con.execute("SELECT id,admin_id,note_text,created_at FROM veltra_crm_notes WHERE user_id=? ORDER BY id DESC LIMIT 50", (uid,)).fetchall()
        metrics = con.execute(f"SELECT COUNT(*) AS paid_orders,COALESCE(SUM(CASE WHEN LOWER(TRIM(COALESCE(currency,'تومان'))) IN ('تومان','toman','irt') THEN price ELSE 0 END),0) AS spend_toman,COALESCE(SUM(CASE WHEN UPPER(TRIM(COALESCE(currency,'')))='XTR' THEN price ELSE 0 END),0) AS spend_xtr,MAX(payment_verified_at) AS last_paid_at FROM orders WHERE user_id=? AND payment_verified_at IS NOT NULL AND TRIM(payment_verified_at)<>'' AND {_ORDER_ELIGIBLE_SQL}", (uid,)).fetchone()
        ticket_count = int(con.execute("SELECT COUNT(*) FROM support_tickets WHERE COALESCE(buyer_user_id,sender_user_id)=?", (uid,)).fetchone()[0] or 0)
    if not user:
        raise ValueError("کاربر پیدا نشد.")
    try:
        tags = json.loads(str(profile["tags_json"] or "[]")) if profile else []
    except Exception:
        tags = []
    metrics_dict = dict(metrics) if metrics else {"paid_orders":0,"spend_toman":0,"last_paid_at":""}
    metrics_dict["ticket_count"] = ticket_count
    return {"user": dict(user), "profile": {"segment_override": str(profile["segment_override"] or "") if profile else "", "tags": tags if isinstance(tags,list) else [], "internal_note": str(profile["internal_note"] or "") if profile else ""}, "metrics": metrics_dict, "notes": [dict(r) for r in notes]}


def _supplier_rows(db: Callable[[], Any]) -> list[dict]:
    with db() as con:
        rows = con.execute("""SELECT s.id,s.supplier_code,s.name,s.category_keys_json,s.contact_reference,s.status,
            s.internal_notes,s.created_at,s.updated_at,
            COUNT(a.id) AS assigned_orders,
            SUM(CASE WHEN a.status='DELIVERED' THEN 1 ELSE 0 END) AS supplier_reported_deliveries,
            SUM(CASE WHEN a.status='FAILED' THEN 1 ELSE 0 END) AS failed_assignments
            FROM veltra_suppliers s LEFT JOIN veltra_supplier_assignments a ON a.supplier_id=s.id
            GROUP BY s.id ORDER BY CASE s.status WHEN 'ACTIVE' THEN 0 ELSE 1 END,s.name""").fetchall()
    result=[]
    for row in rows:
        item=dict(row)
        try: item["category_keys"]=json.loads(item.pop("category_keys_json") or "[]")
        except Exception: item["category_keys"]=[]
        item["assigned_orders"]=int(item["assigned_orders"] or 0)
        item["supplier_reported_deliveries"]=int(item["supplier_reported_deliveries"] or 0)
        item["failed_assignments"]=int(item["failed_assignments"] or 0)
        denom=item["supplier_reported_deliveries"]+item["failed_assignments"]
        item["reported_success_rate_pct"]=round(100*item["supplier_reported_deliveries"]/denom,1) if denom else None
        result.append(item)
    return result


def get_suppliers(db: Callable[[], Any]) -> dict:
    suppliers=_supplier_rows(db)
    with db() as con:
        assignments=con.execute("""SELECT a.id,a.order_id,a.supplier_id,a.supplier_reference,a.status,a.quoted_cost_toman,
            a.actual_cost_toman,a.notes,a.assigned_at,a.updated_at,s.name AS supplier_name,
            o.order_code,o.user_id,o.status AS order_status,o.payment_verified_at,o.delivered_at,
            COALESCE(NULLIF(o.product_name_snapshot,''),p.name,'محصول') AS product_name
            FROM veltra_supplier_assignments a JOIN veltra_suppliers s ON s.id=a.supplier_id
            JOIN orders o ON o.id=a.order_id LEFT JOIN products p ON p.id=o.product_id
            ORDER BY CASE a.status WHEN 'FAILED' THEN 0 WHEN 'ASSIGNED' THEN 1 WHEN 'ACKNOWLEDGED' THEN 2 WHEN 'PROCESSING' THEN 3 ELSE 4 END,a.updated_at DESC LIMIT 150""").fetchall()
    return {"suppliers": suppliers, "assignments": [dict(r) for r in assignments], "assignment_statuses": sorted(_ASSIGNMENT_STATUSES)}


def get_analytics(db: Callable[[], Any], days: int = 30) -> dict:
    """Return verified sales with Toman and Telegram Stars kept in separate currencies."""
    days = max(7, min(int(days), 365))
    with db() as con:
        summary = con.execute(f"""SELECT COUNT(*) AS paid_orders,
            COUNT(CASE WHEN LOWER(TRIM(COALESCE(currency,'تومان'))) IN ('تومان','toman','irt') THEN 1 END) AS toman_paid_orders,
            COALESCE(SUM(CASE WHEN LOWER(TRIM(COALESCE(currency,'تومان'))) IN ('تومان','toman','irt') THEN price ELSE 0 END),0) AS revenue_toman,
            COUNT(CASE WHEN UPPER(TRIM(COALESCE(currency,'')))='XTR' THEN 1 END) AS stars_paid_orders,
            COALESCE(SUM(CASE WHEN UPPER(TRIM(COALESCE(currency,'')))='XTR' THEN price ELSE 0 END),0) AS revenue_xtr,
            COUNT(DISTINCT user_id) AS paying_customers,
            SUM(CASE WHEN delivered_at IS NULL THEN 1 ELSE 0 END) AS awaiting_delivery
            FROM orders WHERE payment_verified_at IS NOT NULL AND TRIM(payment_verified_at)<>''
            AND {_ORDER_ELIGIBLE_SQL}
            AND date(payment_verified_at)>=date('now',?)""", (f"-{days} days",)).fetchone()
        daily = con.execute(f"""SELECT date(payment_verified_at) AS day,COUNT(*) AS order_count,
            COALESCE(SUM(CASE WHEN LOWER(TRIM(COALESCE(currency,'تومان'))) IN ('تومان','toman','irt') THEN price ELSE 0 END),0) AS revenue_toman,
            COALESCE(SUM(CASE WHEN UPPER(TRIM(COALESCE(currency,'')))='XTR' THEN price ELSE 0 END),0) AS revenue_xtr
            FROM orders WHERE payment_verified_at IS NOT NULL AND TRIM(payment_verified_at)<>''
            AND {_ORDER_ELIGIBLE_SQL}
            AND date(payment_verified_at)>=date('now',?) GROUP BY date(payment_verified_at) ORDER BY day""", (f"-{days} days",)).fetchall()
        top_products = con.execute(f"""SELECT o.product_id,COALESCE(NULLIF(o.product_name_snapshot,''),p.name,'محصول') AS product_name,
            COUNT(*) AS paid_orders,
            COALESCE(SUM(CASE WHEN LOWER(TRIM(COALESCE(o.currency,'تومان'))) IN ('تومان','toman','irt') THEN o.price ELSE 0 END),0) AS revenue_toman,
            COALESCE(SUM(CASE WHEN UPPER(TRIM(COALESCE(o.currency,'')))='XTR' THEN o.price ELSE 0 END),0) AS revenue_xtr
            FROM orders o LEFT JOIN products p ON p.id=o.product_id
            WHERE o.payment_verified_at IS NOT NULL AND TRIM(o.payment_verified_at)<>''
            AND {_ORDER_ELIGIBLE_SQL_O} AND date(o.payment_verified_at)>=date('now',?)
            GROUP BY o.product_id,product_name ORDER BY paid_orders DESC,revenue_toman DESC,revenue_xtr DESC LIMIT 10""", (f"-{days} days",)).fetchall()
        statuses = con.execute("SELECT status,COUNT(*) AS count FROM orders WHERE created_at>=datetime('now',?) GROUP BY status ORDER BY count DESC LIMIT 15", (f"-{days} days",)).fetchall()
        user_growth = con.execute("SELECT COUNT(*) FROM users WHERE joined_at>=datetime('now',?)", (f"-{days} days",)).fetchone()[0]
        returning = con.execute(f"""SELECT COUNT(*) FROM (SELECT user_id FROM orders WHERE payment_verified_at IS NOT NULL
            AND TRIM(payment_verified_at)<>'' AND {_ORDER_ELIGIBLE_SQL}
            AND date(payment_verified_at)>=date('now',?) GROUP BY user_id HAVING COUNT(*)>1)""", (f"-{days} days",)).fetchone()[0]
        # Direct supplier contribution is calculated only where an actual supplier
        # cost has been recorded on a delivered, verified Toman order. Unknown costs
        # are not treated as zero and XTR is never mixed into Toman.
        cost_row = con.execute(f"""SELECT COUNT(*) AS known_cost_orders,
            COALESCE(SUM(o.price),0) AS revenue_with_recorded_cost_toman,
            COALESCE(SUM(a.actual_cost_toman),0) AS actual_supplier_cost_toman,
            COALESCE(SUM(o.price-a.actual_cost_toman),0) AS gross_contribution_toman
            FROM orders o JOIN veltra_supplier_assignments a ON a.order_id=o.id
            WHERE o.payment_verified_at IS NOT NULL AND TRIM(o.payment_verified_at)<>''
              AND LOWER(TRIM(COALESCE(o.currency,'تومان'))) IN ('تومان','toman','irt')
              AND a.status='DELIVERED' AND a.actual_cost_toman IS NOT NULL
              AND {_ORDER_ELIGIBLE_SQL_O} AND date(o.payment_verified_at)>=date('now',?)""", (f"-{days} days",)).fetchone()
        paid = int(summary["paid_orders"] or 0)
        toman_paid = int(summary["toman_paid_orders"] or 0)
        revenue_toman = int(summary["revenue_toman"] or 0)
        stars_paid = int(summary["stars_paid_orders"] or 0)
        revenue_xtr = int(summary["revenue_xtr"] or 0)
        known_cost_orders = int(cost_row["known_cost_orders"] or 0)
        known_cost_revenue = int(cost_row["revenue_with_recorded_cost_toman"] or 0)
        actual_supplier_cost = int(cost_row["actual_supplier_cost_toman"] or 0)
        gross_contribution = int(cost_row["gross_contribution_toman"] or 0)
    return {"days": days,
            "summary": {"paid_orders": paid, "revenue_toman": revenue_toman, "stars_paid_orders": stars_paid,
                        "revenue_xtr": revenue_xtr, "paying_customers": int(summary["paying_customers"] or 0),
                        "average_order_toman": round(revenue_toman / toman_paid) if toman_paid else 0,
                        "awaiting_delivery": int(summary["awaiting_delivery"] or 0), "new_users": int(user_growth or 0),
                        "returning_customers": int(returning or 0)},
            "profitability": {"known_cost_orders": known_cost_orders, "toman_paid_orders": toman_paid,
                              "cost_coverage_percent": round(known_cost_orders * 100 / toman_paid, 1) if toman_paid else 0,
                              "revenue_with_recorded_cost_toman": known_cost_revenue,
                              "actual_supplier_cost_toman": actual_supplier_cost,
                              "gross_contribution_toman": gross_contribution,
                              "missing_cost_orders": max(0, toman_paid-known_cost_orders)},
            "daily": [dict(r) for r in daily], "top_products": [dict(r) for r in top_products],
            "statuses": [dict(r) for r in statuses],
            "revenue_basis": "فقط سفارش‌های دارای payment_verified_at شمرده می‌شوند؛ درآمد تومان و Stars (XTR) مستقل هستند و با هم جمع نمی‌شوند. سفارش لغوشده از فروش حذف می‌شود. سود ناخالص فقط برای سفارش‌های تومانی تحویل‌شده با هزینه واقعی ثبت‌شده محاسبه می‌شود؛ هزینه ثبت‌نشده صفر فرض نمی‌شود و این شاخص سود خالص کسب‌وکار نیست."}


def get_finance_reconciliation(db: Callable[[], Any]) -> dict:
    with db() as con:
        totals=con.execute("""SELECT COUNT(*) AS all_checkouts,
            SUM(CASE WHEN status IN ('PAID','PAID_REVIEW') THEN 1 ELSE 0 END) AS paid_checkouts,
            SUM(CASE WHEN status IN ('PENDING','SENT') THEN 1 ELSE 0 END) AS open_checkouts,
            SUM(CASE WHEN status IN ('PAID','PAID_REVIEW') AND (order_id IS NULL OR order_id=0 OR NOT EXISTS(SELECT 1 FROM orders o WHERE o.id=miniapp_stars_checkouts.order_id)) THEN 1 ELSE 0 END) AS missing_orders,
            SUM(CASE WHEN status IN ('PAYMENT_REVIEW','PAID_REVIEW') THEN 1 ELSE 0 END) AS review_checkouts
            FROM miniapp_stars_checkouts""").fetchone()
        recent=con.execute("""SELECT c.payload,c.user_id,c.product_id,c.product_name,c.stars_amount,c.status,c.telegram_charge_id,
            c.order_id,c.created_at,c.paid_at,COALESCE(o.order_code,'') AS order_code,COALESCE(o.status,'') AS order_status
            FROM miniapp_stars_checkouts c LEFT JOIN orders o ON o.id=c.order_id
            WHERE c.status IN ('PAID','PAID_REVIEW','PAYMENT_REVIEW')
            ORDER BY c.created_at DESC LIMIT 100""").fetchall()
        exceptions=con.execute("SELECT id,payload,user_id,currency,total_amount,telegram_charge_id,reason,status,created_at,resolved_at,resolved_by FROM miniapp_stars_payment_exceptions WHERE status='OPEN' ORDER BY id DESC LIMIT 100").fetchall()
        last_run=con.execute("SELECT id,created_at,result_json FROM veltra_finance_reconciliation_runs ORDER BY id DESC LIMIT 1").fetchone()
        sync=con.execute("SELECT next_offset,history_complete,updated_at FROM veltra_finance_provider_state WHERE id=1").fetchone()
        provider_count=int(con.execute("SELECT COUNT(*) FROM veltra_stars_provider_transactions").fetchone()[0] or 0)
    last_summary={}
    if last_run:
        try: last_summary=json.loads(str(last_run["result_json"] or "{}"))
        except Exception: last_summary={}
    provider_sync={"next_offset":int(sync["next_offset"] or 0) if sync else 0,
                   "history_complete":bool(sync["history_complete"]) if sync else False,
                   "updated_at":str(sync["updated_at"] or "") if sync else "",
                   "stored_incoming_transactions":provider_count}
    return {"totals":{k:int(totals[k] or 0) for k in ("all_checkouts","paid_checkouts","open_checkouts","missing_orders","review_checkouts")},
            "checkouts": [dict(r) for r in recent],"exceptions":[dict(r) for r in exceptions],
            "provider_sync":provider_sync,
            "last_provider_reconciliation":{"id":int(last_run["id"]),"created_at":str(last_run["created_at"]),**last_summary} if last_run else None}


def record_provider_reconciliation(db: Callable[[], Any], admin_id: int, transactions: Any, now_fn: Callable[[], str], audit: Callable | None = None,
                                   *, offset_start: int | None = None, next_offset: int | None = None,
                                   history_complete: bool | None = None, pages_fetched: int = 1) -> dict:
    """Persist incoming provider transactions and reconcile all local paid XTR checkouts.

    Telegram limits each request to 100 transactions. The caller may fetch several pages;
    their offset is persisted, so later runs continue from the next chronological page.
    Only positive incoming transactions are retained. The scan is read-only for orders,
    checkouts and balances; an incomplete scan never labels unseen history as unpaid.
    """
    if not isinstance(transactions, (list, tuple)) or len(transactions) > 1000:
        raise ValueError("فهرست تراکنش‌های دریافتی از تلگرام معتبر نیست.")
    now=_now_text(now_fn)
    new_provider_rows=[]
    for item in transactions:
        if isinstance(item, dict):
            charge_id=str(item.get("id") or "").strip()
            amount_raw=item.get("amount",0)
            date_raw=item.get("date","")
        else:
            charge_id=str(getattr(item,"id","") or "").strip()
            amount_raw=getattr(item,"amount",0)
            date_raw=getattr(item,"date","")
        if not charge_id or len(charge_id)>200:
            continue
        try: amount=int(amount_raw)
        except (TypeError,ValueError,OverflowError): continue
        # Incoming Stars payments are positive. Negative outgoing movements are not
        # added to this payment ledger or used as evidence for a customer checkout.
        if amount<=0 or amount>1_000_000_000: continue
        if hasattr(date_raw,"isoformat"):
            transaction_date=date_raw.isoformat()
        else:
            transaction_date=str(date_raw or "")[:80]
        new_provider_rows.append((charge_id,amount,transaction_date,now))
    with db() as con:
        con.execute("BEGIN IMMEDIATE")
        state=con.execute("SELECT next_offset,history_complete FROM veltra_finance_provider_state WHERE id=1").fetchone()
        expected_start=int(state["next_offset"] or 0) if state else 0
        start=expected_start if offset_start is None else _int(offset_start,minimum=0,maximum=2_147_483_647)
        if start!=expected_start:
            raise ValueError("نشانگر همگام‌سازی سابقه Stars تغییر کرده است؛ صفحه را تازه‌سازی و دوباره تلاش کنید.")
        calculated_next=start+len(transactions)
        end=calculated_next if next_offset is None else _int(next_offset,minimum=start,maximum=2_147_483_647)
        if end!=calculated_next:
            raise ValueError("محدوده صفحه‌های دریافتی با offset سابقه Stars تطبیق ندارد.")
        complete=(len(transactions)<100) if history_complete is None else bool(history_complete)
        con.executemany("INSERT OR IGNORE INTO veltra_stars_provider_transactions(transaction_id,amount,transaction_date,fetched_at) VALUES(?,?,?,?)",new_provider_rows)
        con.execute("UPDATE veltra_finance_provider_state SET next_offset=?,history_complete=?,updated_at=? WHERE id=1",(end,1 if complete else 0,now))
        local_rows=con.execute("""SELECT order_id,user_id,telegram_charge_id,stars_amount,status,paid_at
            FROM miniapp_stars_checkouts WHERE telegram_charge_id<>'' AND status IN ('PAID','PAID_REVIEW')
            ORDER BY paid_at DESC""").fetchall()
        provider_rows=con.execute("SELECT transaction_id,amount FROM veltra_stars_provider_transactions").fetchall()
        provider_by_id={str(r["transaction_id"]):int(r["amount"]) for r in provider_rows}
        matched=[]; mismatched=[]; not_found=[]; not_yet_scanned=[]
        for row in local_rows:
            cid=str(row["telegram_charge_id"] or "")
            expected=int(row["stars_amount"] or 0)
            actual=provider_by_id.get(cid)
            item={"order_id":int(row["order_id"] or 0),"user_id":int(row["user_id"]),"stars_amount":expected,
                  "status":str(row["status"] or ""),"paid_at":str(row["paid_at"] or "")}
            if actual is None:
                (not_found if complete else not_yet_scanned).append(item)
            elif actual==expected:
                matched.append(item)
            else:
                mismatched.append({**item,"provider_amount":actual})
        provider_count=len(provider_by_id)
        summary={"provider_page_size":len(transactions),"provider_new_incoming":len(new_provider_rows),
                 "provider_unique_charge_ids":provider_count,"provider_history_next_offset":end,
                 "provider_history_complete":complete,"provider_pages_fetched":_int(pages_fetched,minimum=0,maximum=20),
                 "local_paid_checkouts_checked":len(local_rows),"matched":len(matched),
                 "amount_mismatches":len(mismatched),"not_in_provider_history":len(not_found),
                 "not_yet_scanned":len(not_yet_scanned),"matched_items":matched[:100],
                 "mismatched_items":mismatched[:100],"not_in_provider_history_items":not_found[:100],
                 "not_yet_scanned_items":not_yet_scanned[:100],
                 "limitation":("تاریخچهٔ در دسترس ارائه‌دهنده تا انتهای فعلی پیمایش شده است؛ این گزارش فقط تطبیق خواندنی است و هیچ سفارش یا وضعیت پرداختی را تغییر نمی‌دهد."
                               if complete else "پیمایش تاریخچه ادامه دارد؛ offset ذخیره شده است. موارد نیافته تا پایان پیمایش، پرداخت‌نشده محسوب نمی‌شوند.")}
        cur=con.execute("INSERT INTO veltra_finance_reconciliation_runs(created_at,created_by,result_json) VALUES(?,?,?)",
                        (now,int(admin_id),json.dumps(summary,ensure_ascii=False,separators=(",",":"))))
        if audit: audit(con,int(admin_id),"stars_provider_reconciliation",int(cur.lastrowid),
                        f"offset={start}:{end};pages={summary['provider_pages_fetched']};provider={provider_count};local={len(local_rows)};matched={len(matched)};mismatch={len(mismatched)};not_found={len(not_found)};not_scanned={len(not_yet_scanned)}")
    return {"ok":True,"run_id":int(cur.lastrowid),**summary}

def create_supplier(db: Callable[[], Any], admin_id: int, body: dict, now_fn: Callable[[], str], audit: Callable | None = None) -> dict:
    code=_text(body.get("supplier_code"),40,required=True).upper()
    if not re.fullmatch(r"[A-Z0-9][A-Z0-9_-]{1,39}",code): raise ValueError("کد تأمین‌کننده باید از حروف لاتین، عدد، _ یا - تشکیل شود.")
    name=_text(body.get("name"),120,required=True)
    categories=_json_list(body.get("category_keys",[]),50,pattern=r"[a-z0-9_-]{1,40}")
    contact=_text(body.get("contact_reference"),120)
    notes=_text(body.get("internal_notes"),1000)
    now=_now_text(now_fn)
    with db() as con:
        cur=con.execute("INSERT INTO veltra_suppliers(supplier_code,name,category_keys_json,contact_reference,status,internal_notes,created_at,updated_at,created_by,updated_by) VALUES(?,?,?,?,?,?,?,?,?,?)",
            (code,name,json.dumps(categories),contact,"ACTIVE",notes,now,now,int(admin_id),int(admin_id)))
        sid=int(cur.lastrowid)
        if audit: audit(con,int(admin_id),"supplier_created",sid,f"code={code};category_count={len(categories)}")
    return {"id":sid,"created":True}


def update_supplier(db: Callable[[], Any], admin_id: int, supplier_id: int, body: dict, now_fn: Callable[[], str], audit: Callable | None = None) -> dict:
    sid=_int(supplier_id,minimum=1,maximum=2_147_483_647)
    allowed={"name","category_keys","contact_reference","status","internal_notes"}
    if not (set(body) & allowed): raise ValueError("تغییری برای ذخیره ارسال نشده است.")
    updates=[]; values=[]
    if "name" in body: updates.append("name=?"); values.append(_text(body["name"],120,required=True))
    if "category_keys" in body: updates.append("category_keys_json=?"); values.append(json.dumps(_json_list(body["category_keys"],50,pattern=r"[a-z0-9_-]{1,40}"),ensure_ascii=False))
    if "contact_reference" in body: updates.append("contact_reference=?"); values.append(_text(body["contact_reference"],120))
    if "internal_notes" in body: updates.append("internal_notes=?"); values.append(_text(body["internal_notes"],1000))
    if "status" in body:
        status=str(body["status"] or "").upper()
        if status not in _SUPPLIER_STATUSES: raise ValueError("وضعیت تأمین‌کننده معتبر نیست.")
        updates.append("status=?"); values.append(status)
    now=_now_text(now_fn); updates.extend(["updated_at=?","updated_by=?"]); values.extend([now,int(admin_id),sid])
    with db() as con:
        cur=con.execute("UPDATE veltra_suppliers SET "+",".join(updates)+" WHERE id=?",tuple(values))
        if not cur.rowcount: raise ValueError("تأمین‌کننده پیدا نشد.")
        if audit: audit(con,int(admin_id),"supplier_updated",sid,",".join(sorted(set(body)&allowed)))
    return {"ok":True}


def assign_supplier(db: Callable[[], Any], admin_id: int, order_id: int, body: dict, now_fn: Callable[[], str], audit: Callable | None = None) -> dict:
    oid=_int(order_id,minimum=1,maximum=2_147_483_647)
    sid=_int(body.get("supplier_id"),minimum=1,maximum=2_147_483_647)
    reference=_text(body.get("supplier_reference"),120)
    notes=_text(body.get("notes"),500)
    cost=_int(body.get("quoted_cost_toman",0),minimum=0,maximum=2_000_000_000,default=0)
    now=_now_text(now_fn)
    with db() as con:
        con.execute("BEGIN IMMEDIATE")
        order=con.execute("SELECT id,user_id,payment_verified_at,delivered_at,order_code,status FROM orders WHERE id=?",(oid,)).fetchone()
        if not order: raise ValueError("سفارش پیدا نشد.")
        if not order["payment_verified_at"]: raise ValueError("فقط سفارش دارای پرداخت تأییدشده قابل واگذاری است.")
        if order["delivered_at"]: raise ValueError("سفارش قبلاً تحویل شده است؛ واگذاری مجدد مجاز نیست.")
        if _order_status_is_canceled(order["status"]): raise ValueError("سفارش لغوشده قابل واگذاری نیست.")
        if _order_status_is_delivered(order["status"]): raise ValueError("سفارش تحویل‌شده قابل واگذاری مجدد نیست.")
        if _normalized_order_status(order["status"]) in {"بازپرداختشده", "refunded"}: raise ValueError("سفارش نهایی‌شدهٔ تاریخی قابل واگذاری نیست.")
        supplier=con.execute("SELECT id,status FROM veltra_suppliers WHERE id=?",(sid,)).fetchone()
        if not supplier or supplier["status"]!="ACTIVE": raise ValueError("تأمین‌کننده فعال پیدا نشد.")
        old=con.execute("SELECT id,supplier_id,status FROM veltra_supplier_assignments WHERE order_id=?",(oid,)).fetchone()
        if old:
            assignment_id=int(old["id"]); old_status=str(old["status"] or "")
            if old_status in {"DELIVERED","CANCELED"}: raise ValueError("واگذاری نهایی‌شده یا لغوشده قابل جایگزینی نیست.")
            con.execute("UPDATE veltra_supplier_assignments SET supplier_id=?,supplier_reference=?,status='ASSIGNED',quoted_cost_toman=?,actual_cost_toman=NULL,notes=?,assigned_by=?,assigned_at=?,updated_at=? WHERE id=?",
                        (sid,reference,cost,notes,int(admin_id),now,now,assignment_id))
        else:
            cur=con.execute("INSERT INTO veltra_supplier_assignments(order_id,supplier_id,supplier_reference,status,quoted_cost_toman,notes,assigned_by,assigned_at,updated_at) VALUES(?,?,?,'ASSIGNED',?,?,?,?,?)",
                            (oid,sid,reference,cost,notes,int(admin_id),now,now))
            assignment_id=int(cur.lastrowid); old_status=""
        con.execute("INSERT INTO veltra_supplier_assignment_events(assignment_id,order_id,supplier_id,old_status,new_status,note,actor_admin_id,created_at) VALUES(?,?,?,?,?,?,?,?)",
                    (assignment_id,oid,sid,old_status,"ASSIGNED",notes,int(admin_id),now))
        if audit: audit(con,int(admin_id),"supplier_order_assigned",oid,f"supplier_id={sid};assignment_id={assignment_id}")
    return {"ok":True,"assignment_id":assignment_id,"order_code":str(order["order_code"] or f"#{oid}")}


def update_supplier_assignment(db: Callable[[], Any], admin_id: int, assignment_id: int, body: dict, now_fn: Callable[[], str], audit: Callable | None = None, log_order_event: Callable | None = None) -> dict:
    aid=_int(assignment_id,minimum=1,maximum=2_147_483_647)
    new_status=str(body.get("status") or "").upper()
    if new_status not in _ASSIGNMENT_STATUSES: raise ValueError("وضعیت واگذاری معتبر نیست.")
    actual=None
    if "actual_cost_toman" in body and body["actual_cost_toman"] not in (None,""):
        actual=_int(body["actual_cost_toman"],minimum=0,maximum=2_000_000_000)
    ref=_text(body.get("supplier_reference"),120) if "supplier_reference" in body else None
    notes=_text(body.get("notes"),500) if "notes" in body else None
    now=_now_text(now_fn)
    with db() as con:
        con.execute("BEGIN IMMEDIATE")
        row=con.execute("SELECT id,order_id,supplier_id,status FROM veltra_supplier_assignments WHERE id=?",(aid,)).fetchone()
        if not row: raise ValueError("واگذاری پیدا نشد.")
        old_status=str(row["status"] or "")
        if old_status in {"DELIVERED","CANCELED"} and new_status!=old_status:
            raise ValueError("واگذاری نهایی‌شده قابل تغییر وضعیت نیست.")
        order=con.execute("SELECT id,payment_verified_at,delivered_at,status FROM orders WHERE id=?",(int(row["order_id"]),)).fetchone()
        if not order:
            raise ValueError("سفارش مرتبط با واگذاری پیدا نشد.")
        order_status=str(order["status"] or "").strip().lower()
        if _order_status_is_canceled(order_status) or _normalized_order_status(order_status) in {"بازپرداختشده", "refunded"}:
            if new_status != "CANCELED":
                raise ValueError("سفارش لغوشده یا نهایی‌شده قابل پردازش تأمین‌کننده نیست.")
        if _order_status_is_delivered(order_status) and new_status != "DELIVERED":
            raise ValueError("سفارش تحویل‌شده قابل تغییر گردش تأمین‌کننده نیست.")
        if new_status=="DELIVERED":
            if not order["payment_verified_at"]:
                raise ValueError("تحویل سفارش بدون پرداخت تأییدشده مجاز نیست.")
            if _order_status_is_canceled(order_status) or _order_status_is_delivered(order_status) or _normalized_order_status(order_status) in {"بازپرداختشده", "refunded"}:
                raise ValueError("سفارش لغوشده، نهایی‌شده یا تحویل‌شده قابل تحویل مجدد نیست.")
        sets=["status=?","updated_at=?"]; vals=[new_status,now]
        if "actual_cost_toman" in body: sets.append("actual_cost_toman=?"); vals.append(actual)
        if ref is not None: sets.append("supplier_reference=?"); vals.append(ref)
        if notes is not None: sets.append("notes=?"); vals.append(notes)
        vals.append(aid)
        con.execute("UPDATE veltra_supplier_assignments SET "+",".join(sets)+" WHERE id=?",vals)
        con.execute("INSERT INTO veltra_supplier_assignment_events(assignment_id,order_id,supplier_id,old_status,new_status,note,actor_admin_id,created_at) VALUES(?,?,?,?,?,?,?,?)",
                    (aid,int(row["order_id"]),int(row["supplier_id"]),old_status,new_status,notes or "",int(admin_id),now))
        if new_status=="DELIVERED" and not order["delivered_at"]:
            changed_order = con.execute("UPDATE orders SET status='تحویل‌شده',delivered_at=? WHERE id=? AND payment_verified_at IS NOT NULL AND delivered_at IS NULL",
                                        (now,int(row["order_id"])))
            if changed_order.rowcount != 1:
                raise ValueError("وضعیت سفارش هم‌زمان تغییر کرده است؛ تحویل در سیستم ثبت نشد.")
            if log_order_event:
                log_order_event(con,int(row["order_id"]),"supplier_delivery_confirmed","تحویل‌شده",notes or "تحویل توسط مدیر تأیید شد.",int(admin_id))
        if audit: audit(con,int(admin_id),"supplier_assignment_updated",int(row["order_id"]),f"assignment_id={aid};{old_status}->{new_status}")
    return {"ok":True,"order_status":"تحویل‌شده" if new_status=="DELIVERED" else None}


def update_crm_profile(db: Callable[[], Any], admin_id: int, user_id: int, body: dict, now_fn: Callable[[], str], audit: Callable | None = None) -> dict:
    uid=_int(user_id,minimum=1,maximum=9_223_372_036_854_775_807)
    override=str(body.get("segment_override") or "").strip().lower()
    if override and override not in _SEGMENTS: raise ValueError("بخش‌بندی مشتری معتبر نیست.")
    tags=_json_list(body.get("tags",[]),15,pattern=None)
    if any(len(x)>32 for x in tags): raise ValueError("طول هر برچسب حداکثر ۳۲ نویسه است.")
    note=_text(body.get("internal_note"),1000)
    now=_now_text(now_fn)
    with db() as con:
        exists=con.execute("SELECT 1 FROM users WHERE user_id=?",(uid,)).fetchone()
        if not exists: raise ValueError("کاربر پیدا نشد.")
        con.execute("""INSERT INTO veltra_crm_profiles(user_id,segment_override,tags_json,internal_note,updated_at,updated_by)
            VALUES(?,?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET segment_override=excluded.segment_override,
            tags_json=excluded.tags_json,internal_note=excluded.internal_note,updated_at=excluded.updated_at,updated_by=excluded.updated_by""",
            (uid,override,json.dumps(tags,ensure_ascii=False),note,now,int(admin_id)))
        if audit: audit(con,int(admin_id),"crm_profile_updated",uid,f"segment={override};tags={len(tags)}")
    return {"ok":True,"user_id":uid}


def add_crm_note(db: Callable[[], Any], admin_id: int, user_id: int, body: dict, now_fn: Callable[[], str], audit: Callable | None = None) -> dict:
    uid=_int(user_id,minimum=1,maximum=9_223_372_036_854_775_807)
    note=_text(body.get("note"),1000,required=True)
    now=_now_text(now_fn)
    with db() as con:
        if not con.execute("SELECT 1 FROM users WHERE user_id=?",(uid,)).fetchone(): raise ValueError("کاربر پیدا نشد.")
        cur=con.execute("INSERT INTO veltra_crm_notes(user_id,admin_id,note_text,created_at) VALUES(?,?,?,?)",(uid,int(admin_id),note,now))
        if audit: audit(con,int(admin_id),"crm_note_added",uid,f"note_id={int(cur.lastrowid)}")
        return {"ok":True,"note_id":int(cur.lastrowid)}


def update_automation_rule(db: Callable[[], Any], admin_id: int, rule_key: str, body: dict, now_fn: Callable[[], str], audit: Callable | None = None) -> dict:
    key=str(rule_key or "").strip().lower()
    if key not in _AUTOMATION_RULES: raise ValueError("قانون اتوماسیون ناشناخته است.")
    enabled=1 if bool(body.get("enabled")) else 0
    default, maximum=_AUTOMATION_RULES[key][2],_AUTOMATION_RULES[key][3]
    threshold=_int(body.get("threshold_value",default),minimum=1,maximum=maximum)
    now=_now_text(now_fn)
    with db() as con:
        con.execute("UPDATE veltra_automation_rules SET enabled=?,threshold_value=?,updated_at=?,updated_by=? WHERE rule_key=?",
                    (enabled,threshold,now,int(admin_id),key))
        if audit: audit(con,int(admin_id),"automation_rule_updated",0,f"rule={key};enabled={enabled};threshold={threshold}")
    return {"ok":True,"rule_key":key,"enabled":bool(enabled),"threshold_value":threshold}


def get_automation(db: Callable[[], Any]) -> dict:
    with db() as con:
        rules=con.execute("SELECT rule_key,title,description,enabled,threshold_value,updated_at,updated_by FROM veltra_automation_rules ORDER BY rule_key").fetchall()
        recent=con.execute("SELECT rule_key,entity_type,entity_id,last_notified_at,last_value,updated_at FROM veltra_automation_alert_state WHERE active=1 ORDER BY updated_at DESC LIMIT 100").fetchall()
    return {"rules":[dict(r) for r in rules],"active_alerts":[dict(r) for r in recent],"interval_seconds":60,
            "policy":"فقط پیام مدیریتی؛ بدون پیام بازاریابی و بدون اعلان خودکار تغییر قیمت محصول."}


async def run_automation_cycle(db: Callable[[], Any], bot: Any, admin_id: int, now_fn: Callable[[], str]) -> int:
    """Send each active management alert once; retry failures with bounded backoff."""
    if not admin_id or bot is None:
        return 0
    now_text = _now_text(now_fn)
    now = _parse_dt(now_text) or datetime.now(timezone.utc)
    with db() as con:
        con.execute("BEGIN IMMEDIATE")
        rules = {str(r["rule_key"]): dict(r) for r in con.execute("SELECT * FROM veltra_automation_rules WHERE enabled=1").fetchall()}
        if not rules:
            return 0
        candidates: dict[str, list[tuple[str, str, str]]] = {k: [] for k in rules}
        if "paid_undelivered" in rules:
            rows = con.execute(f"SELECT id,order_code,product_name_snapshot,created_at,payment_verified_at FROM orders WHERE payment_verified_at IS NOT NULL AND TRIM(payment_verified_at)<>'' AND delivered_at IS NULL AND {_ORDER_ELIGIBLE_SQL} AND LOWER(TRIM(COALESCE(status,'')))<>'تحویل‌شده' ORDER BY id DESC LIMIT 300").fetchall()
            minutes = int(rules["paid_undelivered"]["threshold_value"] or 30)
            for row in rows:
                paid_at = _parse_dt(row["payment_verified_at"] or row["created_at"])
                if paid_at and now - paid_at >= timedelta(minutes=minutes):
                    label = f"{row['order_code'] or ('#'+str(row['id']))} · {row['product_name_snapshot'] or 'محصول'}"
                    candidates["paid_undelivered"].append(("order", str(row["id"]), label))
        if "payment_exceptions" in rules:
            rows = con.execute("SELECT id,user_id,reason,created_at FROM miniapp_stars_payment_exceptions WHERE status='OPEN' ORDER BY id DESC LIMIT 300").fetchall()
            minutes = int(rules["payment_exceptions"]["threshold_value"] or 15)
            for row in rows:
                created = _parse_dt(row["created_at"])
                if created and now - created >= timedelta(minutes=minutes):
                    candidates["payment_exceptions"].append(("payment_exception", str(row["id"]), f"پرونده #{row['id']} · کاربر {row['user_id']} · {row['reason']}"))
        if "low_stock" in rules:
            threshold = int(rules["low_stock"]["threshold_value"] or 3)
            rows = con.execute("SELECT p.id,p.name,c.stock_quantity FROM products p JOIN miniapp_product_controls c ON c.product_id=p.id WHERE p.active=1 AND c.inventory_enabled=1 AND c.stock_quantity<=? ORDER BY c.stock_quantity,p.id LIMIT 300", (threshold,)).fetchall()
            for row in rows:
                candidates["low_stock"].append(("product", str(row["id"]), f"{row['name']} · موجودی {row['stock_quantity']}"))
        if "supplier_overdue" in rules:
            minutes = int(rules["supplier_overdue"]["threshold_value"] or 60)
            rows = con.execute(f"""SELECT a.id,a.order_id,a.status,a.updated_at,a.supplier_reference,
                COALESCE(o.order_code,'#'||a.order_id) AS order_code,s.name AS supplier_name
                FROM veltra_supplier_assignments a JOIN veltra_suppliers s ON s.id=a.supplier_id
                JOIN orders o ON o.id=a.order_id
                WHERE a.status IN ('ASSIGNED','ACKNOWLEDGED','PROCESSING') AND {_ORDER_ELIGIBLE_SQL_O}
                  AND o.delivered_at IS NULL AND LOWER(TRIM(COALESCE(o.status,'')))<>'تحویل‌شده'
                ORDER BY a.updated_at LIMIT 300""").fetchall()
            for row in rows:
                updated = _parse_dt(row["updated_at"])
                if updated and now - updated >= timedelta(minutes=minutes):
                    label = f"{row['order_code']} · {row['supplier_name']} · {row['status']}"
                    candidates["supplier_overdue"].append(("supplier_assignment", str(row["id"]), label))

        current_keys = {(rule, etype, eid) for rule, items in candidates.items() for etype, eid, _ in items}
        old_active = con.execute("SELECT rule_key,entity_type,entity_id FROM veltra_automation_alert_state WHERE active=1").fetchall()
        for row in old_active:
            key = (str(row["rule_key"]), str(row["entity_type"]), str(row["entity_id"]))
            if key not in current_keys:
                con.execute("UPDATE veltra_automation_alert_state SET active=0,next_retry_at='',updated_at=? WHERE rule_key=? AND entity_type=? AND entity_id=?", (now_text, *key))

        to_send = []
        for rule, items in candidates.items():
            for entity_type, entity_id, label in items:
                # A condition that disappears is closed above. If it later becomes
                # eligible again, start a fresh alert lifecycle for that same entity.
                con.execute("UPDATE veltra_automation_alert_state SET active=1,last_notified_at='',retry_count=0,next_retry_at='',last_error='',last_value=?,updated_at=? WHERE rule_key=? AND entity_type=? AND entity_id=? AND active=0",
                            (label, now_text, rule, entity_type, entity_id))
                con.execute("INSERT OR IGNORE INTO veltra_automation_alert_state(rule_key,entity_type,entity_id,active,last_notified_at,last_value,updated_at,retry_count,next_retry_at,last_error) VALUES(?,?,?,1,'',?,?,0,'','')",
                            (rule, entity_type, entity_id, label, now_text))
                existing = con.execute("SELECT active,last_notified_at,retry_count,next_retry_at FROM veltra_automation_alert_state WHERE rule_key=? AND entity_type=? AND entity_id=?", (rule, entity_type, entity_id)).fetchone()
                if not existing or not int(existing["active"] or 0) or str(existing["last_notified_at"] or ""):
                    continue
                retry_at = _parse_dt(existing["next_retry_at"] or "")
                if retry_at and retry_at > now:
                    continue
                retry_count = int(existing["retry_count"] or 0) + 1
                # Reserve the alert before network I/O; concurrent cycles cannot send it twice.
                reservation = (now + timedelta(seconds=90)).isoformat()
                claimed = con.execute("UPDATE veltra_automation_alert_state SET retry_count=?,next_retry_at=?,last_value=?,updated_at=? WHERE rule_key=? AND entity_type=? AND entity_id=? AND active=1 AND last_notified_at='' AND (next_retry_at='' OR next_retry_at<=?)",
                                      (retry_count, reservation, label, now_text, rule, entity_type, entity_id, now_text))
                if claimed.rowcount == 1:
                    to_send.append((rule, entity_type, entity_id, label, retry_count))
    sent = 0
    for rule, entity_type, entity_id, label, retry_count in to_send:
        try:
            title = _AUTOMATION_RULES[rule][0]
            await bot.send_message(chat_id=int(admin_id), text=f"⚠️ VELTRA PREMIUM · هشدار مدیریتی\n{title}\n{label}\n\nاین هشدار فقط برای مدیریت ارسال شده است.")
            with db() as con:
                con.execute("UPDATE veltra_automation_alert_state SET last_notified_at=?,next_retry_at='',last_error='',updated_at=? WHERE rule_key=? AND entity_type=? AND entity_id=?", (now_text, now_text, rule, entity_type, entity_id))
            sent += 1
        except Exception as exc:
            # Keep the alert active and retry with capped exponential backoff; never recreate it each minute.
            delay_minutes = min(60, (1, 2, 5, 15, 30, 60)[min(max(retry_count - 1, 0), 5)])
            next_retry = (now + timedelta(minutes=delay_minutes)).isoformat()
            with db() as con:
                con.execute("UPDATE veltra_automation_alert_state SET next_retry_at=?,last_error=?,updated_at=? WHERE rule_key=? AND entity_type=? AND entity_id=?",
                            (next_retry, f"{type(exc).__name__}: {str(exc)[:240]}", now_text, rule, entity_type, entity_id))
            log.exception("Automation admin notification failed rule=%s entity=%s; retry in %s minutes", rule, entity_id, delay_minutes)
    return sent


def resolve_payment_exception(db: Callable[[], Any], admin_id: int, exception_id: int, note: str, now_fn: Callable[[], str], audit: Callable | None = None) -> dict:
    eid=_int(exception_id,minimum=1,maximum=2_147_483_647)
    note=_text(note,500,required=True)
    now=_now_text(now_fn)
    with db() as con:
        con.execute("BEGIN IMMEDIATE")
        row=con.execute("SELECT id,status,payload,user_id,currency,total_amount,telegram_charge_id,reason FROM miniapp_stars_payment_exceptions WHERE id=?",(eid,)).fetchone()
        if not row: raise ValueError("پرونده مغایرت پرداخت پیدا نشد.")
        if str(row["status"])!="OPEN": return {"ok":True,"already_resolved":True}
        checkout=con.execute("SELECT status,user_id,product_id,product_price_toman,stars_amount,telegram_charge_id,order_id FROM miniapp_stars_checkouts WHERE payload=?",(str(row["payload"] or ""),)).fetchone()
        if not checkout:
            raise ValueError("فاکتور مرتبط پیدا نشد؛ پرونده باز می‌ماند.")
        charge_id=str(row["telegram_charge_id"] or "")
        if str(row["currency"] or "").upper()!="XTR" or int(row["total_amount"] or 0)!=int(checkout["stars_amount"] or 0):
            raise ValueError("مبلغ یا واحد پول پرونده با فاکتور تطبیق ندارد؛ بستن پرونده مجاز نیست.")
        if int(row["user_id"] or 0)!=int(checkout["user_id"] or 0):
            raise ValueError("شناسه کاربر پرونده با فاکتور یکسان نیست؛ پرونده باید باز بماند.")
        if not charge_id or charge_id!=str(checkout["telegram_charge_id"] or ""):
            raise ValueError("شناسه تراکنش پرونده با فاکتور تطبیق ندارد؛ پرونده باید باز بماند.")
        if str(checkout["status"] or "").upper() not in {"PAID","PAID_REVIEW"}:
            raise ValueError("وضعیت فاکتور پرداخت‌شده و معتبر نیست؛ بستن پرونده مجاز نیست.")
        provider=con.execute("SELECT amount,transaction_date FROM veltra_stars_provider_transactions WHERE transaction_id=?",(charge_id,)).fetchone()
        if not provider:
            raise ValueError("تراکنش ورودی متناظر در سابقهٔ دریافت‌شدهٔ ارائه‌دهنده پیدا نشد؛ ابتدا همگام‌سازی سابقه را کامل کنید.")
        if int(provider["amount"] or 0)!=int(checkout["stars_amount"] or 0):
            raise ValueError("مبلغ تراکنش ارائه‌دهنده با فاکتور یکسان نیست؛ پرونده باز می‌ماند.")
        order_id=int(checkout["order_id"] or 0)
        order=con.execute("SELECT id,user_id,product_id,price,currency,payment_verified_at,status FROM orders WHERE id=?",(order_id,)).fetchone() if order_id else None
        if not order or not order["payment_verified_at"]:
            raise ValueError("سفارش متناظر یا زمان تأیید پرداخت در پایگاه داده وجود ندارد؛ پرونده باز می‌ماند.")
        if int(order["user_id"] or 0)!=int(checkout["user_id"] or 0) or int(order["product_id"] or 0)!=int(checkout["product_id"] or 0):
            raise ValueError("مالک یا محصول سفارش با فاکتور مطابقت ندارد؛ پرونده باز می‌ماند.")
        if int(order["price"] or 0)!=int(checkout["product_price_toman"] or 0):
            raise ValueError("مبلغ ریالی سفارش با snapshot فاکتور مطابقت ندارد؛ پرونده باز می‌ماند.")
        if _order_status_is_canceled(order["status"]):
            raise ValueError("سفارش لغوشده است؛ بستن پرونده مغایرت مجاز نیست.")
        cur=con.execute("UPDATE miniapp_stars_payment_exceptions SET status='RESOLVED',resolved_at=?,resolved_by=? WHERE id=? AND status='OPEN'",(now,int(admin_id),eid))
        if cur.rowcount!=1:
            raise ValueError("وضعیت پرونده هم‌زمان تغییر کرده است؛ صفحه را تازه‌سازی کنید.")
        if audit: audit(con,int(admin_id),"stars_payment_exception_resolved_after_provider_verification",eid,
                        f"order_id={order_id};charge={charge_id};provider_amount={int(provider['amount'])};{note}")
    return {"ok":True,"resolved":True,"order_id":order_id,"payment_reconciled":True,"provider_verified":True}

def _table_columns(con: Any, table: str) -> set[str]:
    try:
        return {str(row[1]) for row in con.execute(f"PRAGMA table_info({table})").fetchall()}
    except Exception:
        return set()


def _customer_intelligence_order_is_delivered(row: Any) -> bool:
    try:
        if not str(row["payment_verified_at"] or "").strip() or not str(row["delivered_at"] or "").strip():
            return False
        status = _normalized_order_status(row["status"])
        delivered = status in {
            "delivered", "fulfilled", "complete", "completed", "تحویلشده",
            "تکمیلشد", "تکمیلشده",
        }
        return delivered and not _order_status_is_canceled(row["status"])
    except (KeyError, TypeError):
        return False


def _customer_intelligence_monetary_population(con: Any, cutoff: str) -> list[int]:
    rows = con.execute(f"""SELECT user_id,COALESCE(SUM(price),0) AS spend
        FROM orders WHERE {_CUSTOMER_DELIVERED_SQL} AND LOWER(TRIM(COALESCE(currency,'تومان'))) IN ('تومان','toman','irt')
          AND delivered_at>=? GROUP BY user_id""", (cutoff,)).fetchall()
    return [max(0, int(row["spend"] or 0)) for row in rows if int(row["spend"] or 0) > 0]


def _customer_rfm_scores(recency_days: int | None, frequency: int, monetary: int, population: list[int]) -> dict:
    if frequency <= 0 or recency_days is None:
        return {"recency": None, "frequency": 0, "monetary": 0, "combined": None}
    r_score = 5 if recency_days <= 30 else 4 if recency_days <= 60 else 3 if recency_days <= 90 else 2 if recency_days <= 180 else 1
    f_score = 5 if frequency >= 10 else 4 if frequency >= 5 else 3 if frequency >= 3 else 2 if frequency >= 2 else 1
    if population:
        lower = sum(1 for value in population if value < monetary)
        equal = sum(1 for value in population if value == monetary)
        percentile = (lower + equal / 2) / max(1, len(population))
        m_score = max(1, min(5, int(min(0.999999, percentile) * 5) + 1))
    else:
        m_score = 1
    return {"recency": r_score, "frequency": f_score, "monetary": m_score,
            "combined": r_score + f_score + m_score}


def _customer_rfm_segment(recency_days: int | None, frequency: int, rfm: dict) -> tuple[str, str]:
    if frequency <= 0 or recency_days is None:
        return "no_purchase", "بدون خرید تکمیل‌شده"
    r = int(rfm.get("recency") or 0)
    f = int(rfm.get("frequency") or 0)
    if recency_days > 365:
        return "lost", "از دست‌رفته"
    if r >= 4 and f >= 4:
        return "champions", "مشتریان برتر"
    if r >= 3 and f >= 4:
        return "loyal", "وفادار"
    if r >= 4 and f in {2, 3}:
        return "potential_loyalist", "مستعد وفاداری"
    if f == 1 and recency_days <= 30:
        return "new_customer", "مشتری جدید"
    if recency_days > 180:
        return "hibernating", "راکد"
    if recency_days > 90:
        return "at_risk", "در معرض ریزش"
    if recency_days > 45:
        return "need_attention", "نیازمند توجه"
    return "promising", "در حال رشد"


def _customer_median_purchase_gap(valid_orders: list[dict]) -> float | None:
    dates = sorted(dt for dt in (_parse_dt(item.get("delivered_at")) for item in valid_orders) if dt)
    gaps = sorted((dates[i] - dates[i - 1]).total_seconds() / 86400 for i in range(1, len(dates)))
    if len(gaps) < 2:
        return None
    middle = len(gaps) // 2
    return float(gaps[middle]) if len(gaps) % 2 else float((gaps[middle - 1] + gaps[middle]) / 2)


def _customer_intelligence_confidence(order_count: int, interest_count: int = 0) -> dict:
    if order_count >= 10:
        level, label = "high", "نمونه خرید نسبتاً کافی"
    elif order_count >= 5:
        level, label = "medium", "نمونه خرید محدود اما قابل تحلیل"
    elif order_count >= 2:
        level, label = "low", "نمونه خرید کم"
    elif interest_count > 0:
        level, label = "low", "سیگنال علاقه وجود دارد؛ سابقه خرید کافی نیست"
    else:
        level, label = "insufficient", "داده کافی برای تحلیل رفتاری وجود ندارد"
    return {"level": level, "label": label, "completed_toman_orders": int(order_count),
            "interest_signals": int(interest_count), "is_prediction": False}


def get_customer_intelligence_profile(db: Callable[[], Any], user_id: int, days: int = 180,
                                      now_fn: Callable[[], str] | None = None) -> dict:
    """Build an explainable, first-party customer profile from completed orders and opt-in signals."""
    uid = _int(user_id, minimum=1, maximum=9_223_372_036_854_775_807)
    days = max(30, min(int(days), 365))
    now = _parse_dt(now_fn() if now_fn else datetime.now(timezone.utc).isoformat()) or datetime.now(timezone.utc)
    cutoff = (now - timedelta(days=days)).isoformat(timespec="seconds")
    with db() as con:
        user = con.execute("SELECT user_id,username,first_name,last_name,joined_at FROM users WHERE user_id=?", (uid,)).fetchone()
        if not user:
            raise ValueError("کاربر پیدا نشد.")
        order_columns = _table_columns(con, "orders")
        product_columns = _table_columns(con, "products")
        if not order_columns:
            raise RuntimeError("ساختار جدول سفارش برای تحلیل مشتری در دسترس نیست.")
        select_extras = []
        for column, alias in (("product_name_snapshot", "product_name_snapshot"),
                              ("reward_supplier_cost_snapshot", "reward_supplier_cost_snapshot"),
                              ("reward_supplier_fee_snapshot", "reward_supplier_fee_snapshot"),
                              ("reward_direct_cost_snapshot", "reward_direct_cost_snapshot"),
                              ("reward_net_profit_snapshot_toman", "reward_net_profit_snapshot_toman")):
            select_extras.append(f"o.{column} AS {alias}" if column in order_columns else f"NULL AS {alias}")
        category_expr = "p.category" if "category" in product_columns else "''"
        join_products = "LEFT JOIN products p ON p.id=o.product_id" if "id" in product_columns else ""
        order_rows = con.execute(f"""SELECT o.id,o.product_id,o.price,o.currency,o.status,o.created_at,
            o.payment_verified_at,o.delivered_at,{','.join(select_extras)},{category_expr} AS product_category
            FROM orders o {join_products} WHERE o.user_id=? ORDER BY COALESCE(NULLIF(o.delivered_at,''),o.created_at) DESC,o.id DESC""", (uid,)).fetchall()
        tickets = 0
        if _table_columns(con, "support_tickets"):
            tickets = int(con.execute("SELECT COUNT(*) FROM support_tickets WHERE COALESCE(buyer_user_id,sender_user_id)=?", (uid,)).fetchone()[0] or 0)
        vip = None
        if _table_columns(con, "customer_vip_state"):
            row = con.execute("SELECT tier_key,tier_since,evaluated_at,grace_until FROM customer_vip_state WHERE user_id=?", (uid,)).fetchone()
            vip = dict(row) if row else None
        available_points = None
        loyalty_columns = _table_columns(con, "customer_purchase_points_ledger")
        redemption_columns = _table_columns(con, "customer_points_redemptions")
        if loyalty_columns and redemption_columns:
            now_text = now.isoformat(timespec="seconds")
            earned = int(con.execute("SELECT COALESCE(SUM(points),0) FROM customer_purchase_points_ledger WHERE user_id=? AND status='ACTIVE' AND expires_at>?", (uid, now_text)).fetchone()[0] or 0)
            reserved = int(con.execute("SELECT COALESCE(SUM(points_reserved),0) FROM customer_points_redemptions WHERE user_id=? AND status='ISSUED' AND expires_at>?", (uid, now_text)).fetchone()[0] or 0)
            used = int(con.execute("SELECT COALESCE(SUM(points_used),0) FROM customer_points_redemptions WHERE user_id=? AND status='USED'", (uid,)).fetchone()[0] or 0)
            available_points = max(0, earned - reserved - used)
        # Monetary percentile uses the same verified, delivered Toman population and window.
        population = _customer_intelligence_monetary_population(con, cutoff)
        # Read explicit favorites and opted-in behavioral events. Passive views are ignored unless personalization is enabled.
        preference_enabled = False
        manual_interest_keys: list[str] = []
        if _table_columns(con, "miniapp_user_preferences"):
            pref = con.execute("SELECT interest_keys_json,personalization_enabled FROM miniapp_user_preferences WHERE user_id=?", (uid,)).fetchone()
            if pref:
                preference_enabled = bool(pref["personalization_enabled"])
                try:
                    raw_keys = json.loads(str(pref["interest_keys_json"] or "[]"))
                    manual_interest_keys = [str(x).strip().lower() for x in raw_keys if str(x).strip()][:30] if isinstance(raw_keys, list) else []
                except Exception:
                    manual_interest_keys = []
        favorite_rows = []
        if _table_columns(con, "miniapp_favorites"):
            fav_join = "LEFT JOIN products p ON p.id=f.product_id" if "id" in product_columns else ""
            fav_cat = "p.category" if "category" in product_columns else "''"
            fav_name = "p.name" if "name" in product_columns else "CAST(f.product_id AS TEXT)"
            favorite_rows = con.execute(f"SELECT f.product_id,{fav_name} AS product_name,{fav_cat} AS category FROM miniapp_favorites f {fav_join} WHERE f.user_id=? ORDER BY f.created_at DESC LIMIT 100", (uid,)).fetchall()
        event_rows = []
        if _table_columns(con, "miniapp_product_events"):
            event_rows = con.execute("SELECT category_key,event_type,created_at FROM miniapp_product_events WHERE user_id=? AND created_at>=? ORDER BY id DESC LIMIT 300", (uid, cutoff)).fetchall()

    completed = []
    paid_pending = 0
    paid_invalid = 0
    profit_known_orders = 0
    profit_total = 0
    revenue_toman = 0
    revenue_xtr = 0
    category_counts: Counter[str] = Counter()
    purchased_product_ids: set[int] = set()
    recent_purchase_rows = []
    for raw in order_rows:
        item = dict(raw)
        currency = str(item.get("currency") or "تومان").strip().lower()
        paid = bool(str(item.get("payment_verified_at") or "").strip())
        if paid and _order_status_is_canceled(item.get("status")):
            paid_invalid += 1
        if paid and not str(item.get("delivered_at") or "").strip() and not _order_status_is_canceled(item.get("status")):
            paid_pending += 1
        if not _customer_intelligence_order_is_delivered(item):
            continue
        if currency in {"تومان", "toman", "irt"}:
            amount = max(0, int(item.get("price") or 0))
            revenue_toman += amount
            item["price"] = amount
            completed.append(item)
            purchased_product_ids.add(int(item.get("product_id") or 0))
            category = str(item.get("product_category") or "").strip().lower()
            if category:
                category_counts[category] += 3
            supplier_cost = item.get("reward_supplier_cost_snapshot")
            supplier_fee = item.get("reward_supplier_fee_snapshot")
            direct_cost = item.get("reward_direct_cost_snapshot")
            profit_snapshot = item.get("reward_net_profit_snapshot_toman")
            known_profit = None
            try:
                if profit_snapshot is not None:
                    candidate = int(profit_snapshot)
                    if candidate <= amount:
                        known_profit = candidate
                elif supplier_cost is not None and supplier_fee is not None and direct_cost is not None:
                    known_profit = amount - int(supplier_cost) - int(supplier_fee) - int(direct_cost)
                    if known_profit > amount or int(supplier_cost) < 0 or int(supplier_fee) < 0 or int(direct_cost) < 0:
                        known_profit = None
            except (TypeError, ValueError, OverflowError):
                known_profit = None
            if known_profit is not None:
                profit_known_orders += 1
                profit_total += known_profit
            recent_purchase_rows.append(item)
        elif currency in {"xtr", "stars"}:
            revenue_xtr += max(0, int(item.get("price") or 0))

    interest_signal_count = 0
    for key in manual_interest_keys if preference_enabled else []:
        category_counts[key] += 1
        interest_signal_count += 1
    favorite_product_ids: set[int] = set()
    favorites_out = []
    for fav in favorite_rows:
        pid = int(fav["product_id"] or 0)
        if pid <= 0:
            continue
        favorite_product_ids.add(pid)
        category = str(fav["category"] or "").strip().lower()
        if category:
            category_counts[category] += 2
        interest_signal_count += 1
        if len(favorites_out) < 12:
            favorites_out.append({"product_id": pid, "name": str(fav["product_name"] or "محصول"), "category": category})
    for event in event_rows:
        event_type = str(event["event_type"] or "").lower()
        if event_type in {"view", "viewed"} and not preference_enabled:
            continue
        if event_type in {"not_interested", "dislike"}:
            continue
        category = str(event["category_key"] or "").strip().lower()
        if category and event_type in {"view", "viewed", "favorite", "interested"}:
            category_counts[category] += 1 if event_type in {"view", "viewed"} else 2
            interest_signal_count += 1

    recent_completed = [x for x in completed if _parse_dt(x.get("delivered_at")) and _parse_dt(x.get("delivered_at")) >= _parse_dt(cutoff)]
    last_delivery = max((_parse_dt(x.get("delivered_at")) for x in completed if _parse_dt(x.get("delivered_at"))), default=None)
    recency_days = max(0, (now - last_delivery).days) if last_delivery else None
    rfm = _customer_rfm_scores(recency_days, len(recent_completed), sum(int(x.get("price") or 0) for x in recent_completed), population)
    rfm_key, rfm_label = _customer_rfm_segment(recency_days, len(recent_completed), rfm)
    median_gap = _customer_median_purchase_gap(completed)
    churn = {"status": "unknown", "label": "داده کافی نیست", "ratio_to_cycle": None,
             "median_purchase_gap_days": round(median_gap, 1) if median_gap is not None else None,
             "observations": len(completed), "method": "rule_based_cycle_comparison"}
    if median_gap and median_gap > 0 and recency_days is not None and len(completed) >= 3:
        ratio = recency_days / median_gap
        if ratio <= 1.5:
            key, label = "healthy", "فعال در چرخه معمول خرید"
        elif ratio <= 2:
            key, label = "low", "ریسک پایین"
        elif ratio <= 3:
            key, label = "medium", "ریسک متوسط"
        elif ratio <= 4:
            key, label = "high", "ریسک بالا"
        else:
            key, label = "critical", "ریسک بحرانی"
        churn.update({"status": key, "label": label, "ratio_to_cycle": round(ratio, 2),
                      "confidence": "provisional" if len(completed) < 4 else "rule_based"})

    confidence = _customer_intelligence_confidence(len(completed), interest_signal_count)
    top_categories = [{"key": key, "weight": int(weight), "signal_count": int(weight)}
                      for key, weight in category_counts.most_common(8)]
    recommendations = []
    if top_categories and purchased_product_ids:
        with db() as con:
            product_cols = _table_columns(con, "products")
            if {"id", "name", "category", "active"}.issubset(product_cols):
                candidates = con.execute("SELECT id,name,category,price,currency FROM products WHERE active=1 ORDER BY sort_order DESC,id DESC LIMIT 500").fetchall() if "sort_order" in product_cols else con.execute("SELECT id,name,category,price,currency FROM products WHERE active=1 ORDER BY id DESC LIMIT 500").fetchall()
                controls_exist = bool(_table_columns(con, "miniapp_product_controls"))
                controls = {}
                if controls_exist:
                    controls = {int(r["product_id"]): r for r in con.execute("SELECT product_id,stock_quantity,inventory_enabled FROM miniapp_product_controls").fetchall()}
                for product in candidates:
                    pid = int(product["id"] or 0)
                    category = str(product["category"] or "").strip().lower()
                    if pid <= 0 or pid in purchased_product_ids or pid in favorite_product_ids or category not in category_counts:
                        continue
                    control = controls.get(pid)
                    if control and bool(control["inventory_enabled"]) and int(control["stock_quantity"] or 0) <= 0:
                        continue
                    recommendations.append({"product_id": pid, "name": str(product["name"] or "محصول"),
                                            "category": category, "price": int(product["price"] or 0),
                                            "currency": str(product["currency"] or "تومان"),
                                            "reason": "هم‌راستا با دسته‌بندی خرید یا علاقه ثبت‌شده",
                                            "availability_basis": "فعال در کاتالوگ؛ اعتبار سفارش در زمان خرید دوباره بررسی می‌شود"})
                    if len(recommendations) >= 5:
                        break

    if not completed:
        next_action = {"key": "collect_first_party_signals", "label": "جمع‌آوری سیگنال علاقه بدون تخفیف",
                       "reason": "هنوز سفارش تومانیِ پرداخت‌شده و تحویل‌شده‌ای برای تحلیل چرخه خرید ثبت نشده است.",
                       "evidence": ["completed_toman_orders=0", f"interest_signals={interest_signal_count}"],
                       "execution": "recommendation_only"}
    elif churn["status"] in {"high", "critical"}:
        next_action = {"key": "admin_review_retention", "label": "بازبینی انسانی برای حفظ مشتری",
                       "reason": "فاصله از آخرین خرید از چرخه تاریخی این مشتری بیشتر شده است؛ اقدام مالی خودکار مجاز نیست.",
                       "evidence": [f"recency_days={recency_days}", f"median_gap_days={round(median_gap,1) if median_gap else 'unknown'}", f"risk={churn['status']}"],
                       "execution": "admin_approval_required"}
    elif available_points is not None and available_points > 0:
        next_action = {"key": "show_existing_loyalty_balance", "label": "یادآوری امتیاز وفاداری موجود",
                       "reason": "مشتری امتیاز خرید قابل‌استفاده در دفترکل وفاداری دارد.",
                       "evidence": [f"available_purchase_points={available_points}"], "execution": "non_financial_display"}
    else:
        next_action = {"key": "no_discount_needed", "label": "عدم ارسال تخفیف غیرضروری",
                       "reason": "داده فعلی ضرورت تخفیف یا پیام بازاریابی را اثبات نمی‌کند.",
                       "evidence": [f"completed_toman_orders={len(completed)}", f"recency_days={recency_days}"],
                       "execution": "no_message"}

    timeline = []
    for item in sorted(completed, key=lambda x: (_parse_dt(x.get("delivered_at")) or datetime.min.replace(tzinfo=timezone.utc)), reverse=True)[:12]:
        timeline.append({"type": "order_delivered", "order_id": int(item["id"]),
                         "product_name": str(item.get("product_name_snapshot") or "محصول"),
                         "amount_toman": int(item.get("price") or 0), "delivered_at": str(item.get("delivered_at") or "")})

    decisions = []
    with db() as con:
        if _table_columns(con, "veltra_customer_intelligence_decisions"):
            decisions = [dict(r) for r in con.execute("SELECT id,rule_version,recommended_action,confidence_label,resolution,admin_note,actor_admin_id,created_at,updated_at FROM veltra_customer_intelligence_decisions WHERE user_id=? ORDER BY id DESC LIMIT 20", (uid,)).fetchall()]
    return {
        "user": {"user_id": int(user["user_id"]), "username": str(user["username"] or ""),
                 "display_name": " ".join(x for x in (str(user["first_name"] or ""), str(user["last_name"] or "")) if x).strip(),
                 "joined_at": str(user["joined_at"] or "")},
        "period_days": days,
        "purchase": {"paid_orders_pending_delivery": paid_pending, "paid_cancelled_or_invalid": paid_invalid,
                     "completed_toman_orders": len(completed), "completed_toman_orders_in_period": len(recent_completed),
                     "completed_revenue_toman_lifetime": revenue_toman, "completed_revenue_xtr_lifetime": revenue_xtr,
                     "last_completed_at": str(max((x.get("delivered_at") or "" for x in completed), default="")),
                     "recency_days": recency_days, "median_purchase_gap_days": churn["median_purchase_gap_days"]},
        "rfm": {"period_days": days, "frequency": len(recent_completed),
                "monetary_toman": sum(int(x.get("price") or 0) for x in recent_completed),
                "recency_days": recency_days, "scores": rfm, "segment_key": rfm_key, "segment_label": rfm_label,
                "method": "rule_based_population_percentile; not profitability"},
        "customer_value": {"historical_revenue_toman": revenue_toman, "historical_revenue_xtr": revenue_xtr,
                           "known_order_contribution_toman": profit_total, "known_cost_orders": profit_known_orders,
                           "completed_toman_orders": len(completed),
                           "cost_coverage_percent": round(profit_known_orders * 100 / len(completed), 1) if completed else None,
                           "customer_acquisition_cost_toman": None, "predicted_lifetime_value": None,
                           "profit_note": "فقط Snapshot هزینه/سود معتبر سفارش‌های دارای داده محاسبه شده است؛ هزینه‌های نامعلوم صفر فرض نشده‌اند و این عدد سود خالص کل نیست."},
        "churn": churn,
        "prediction": {"status": "unavailable", "model": None, "purchase_propensity": None,
                       "reason": "در این نسخه مدل آموزش‌دیده و اعتبارسنجی‌شده با داده خارج از نمونه وجود ندارد؛ پیش‌بینی عددی غیرفعال است."},
        "data_confidence": confidence,
        "interests": {"personalization_enabled": preference_enabled, "categories": top_categories,
                      "favorites": favorites_out, "signals_used": interest_signal_count},
        "recommendations": recommendations,
        "next_best_action": next_action,
        "vip": vip,
        "available_purchase_points": available_points,
        "support_ticket_count": tickets,
        "timeline": timeline,
        "decision_history": decisions,
        "data_quality": {"valid_order_rule": "payment_verified_at + delivered_at + delivered status + Toman currency for RFM",
                         "paid_pending_orders_excluded_from_frequency": True,
                         "stars_kept_separate": True, "unknown_cost_is_not_zero": True,
                         "passive_views_used_only_with_personalization_opt_in": True},
        "rule_version": _INTELLIGENCE_RULE_VERSION,
    }


def get_customer_intelligence_dashboard(db: Callable[[], Any], days: int = 180,
                                        now_fn: Callable[[], str] | None = None) -> dict:
    days = max(30, min(int(days), 365))
    now = _parse_dt(now_fn() if now_fn else datetime.now(timezone.utc).isoformat()) or datetime.now(timezone.utc)
    cutoff = (now - timedelta(days=days)).isoformat(timespec="seconds")
    with db() as con:
        total_users = int(con.execute("SELECT COUNT(*) FROM users").fetchone()[0] or 0)
        order_columns = _table_columns(con, "orders")
        cost_complete_terms = []
        if "reward_net_profit_snapshot_toman" in order_columns:
            cost_complete_terms.append("o.reward_net_profit_snapshot_toman IS NOT NULL")
        if {"reward_supplier_cost_snapshot", "reward_supplier_fee_snapshot", "reward_direct_cost_snapshot"}.issubset(order_columns):
            cost_complete_terms.append("(o.reward_supplier_cost_snapshot IS NOT NULL AND o.reward_supplier_fee_snapshot IS NOT NULL AND o.reward_direct_cost_snapshot IS NOT NULL)")
        cost_known_expr = "SUM(CASE WHEN " + (" OR ".join(cost_complete_terms) if cost_complete_terms else "0") + " THEN 1 ELSE 0 END)"
        summary_rows = con.execute(f"""SELECT o.user_id,COUNT(*) AS completed_orders,
            COALESCE(SUM(o.price),0) AS revenue_toman,MAX(o.delivered_at) AS last_completed_at,
            {cost_known_expr} AS cost_known_orders
            FROM orders o WHERE {_CUSTOMER_DELIVERED_SQL} AND LOWER(TRIM(COALESCE(o.currency,'تومان'))) IN ('تومان','toman','irt')
            GROUP BY o.user_id""").fetchall()
        period_rows = con.execute(f"""SELECT o.user_id,COUNT(*) AS completed_orders,
            COALESCE(SUM(o.price),0) AS revenue_toman,MAX(o.delivered_at) AS last_completed_at,
            {cost_known_expr} AS cost_known_orders
            FROM orders o WHERE {_CUSTOMER_DELIVERED_SQL} AND LOWER(TRIM(COALESCE(o.currency,'تومان'))) IN ('تومان','toman','irt')
              AND o.delivered_at>=? GROUP BY o.user_id""", (cutoff,)).fetchall()
        paid_pending = int(con.execute(f"""SELECT COUNT(*) FROM orders WHERE COALESCE(payment_verified_at,'')<>''
            AND COALESCE(delivered_at,'')='' AND {_ORDER_ELIGIBLE_SQL} AND created_at>=?""", (cutoff,)).fetchone()[0] or 0)
    customers_with_completed = len(summary_rows)
    returning = sum(1 for row in summary_rows if int(row["completed_orders"] or 0) >= 2)
    new_30d = sum(1 for row in summary_rows if ( _parse_dt(row["last_completed_at"]) and (now - _parse_dt(row["last_completed_at"])).days <= 30 ))
    no_purchase = max(0, total_users - customers_with_completed)
    cooling = sum(1 for row in summary_rows if _parse_dt(row["last_completed_at"]) and 30 < (now - _parse_dt(row["last_completed_at"])).days <= 90)
    inactive = sum(1 for row in summary_rows if _parse_dt(row["last_completed_at"]) and (now - _parse_dt(row["last_completed_at"])).days > 90)
    active = new_30d
    cost_known = sum(int(row["cost_known_orders"] or 0) for row in period_rows)
    period_order_total = sum(int(row["completed_orders"] or 0) for row in period_rows)
    period_revenue = sum(int(row["revenue_toman"] or 0) for row in period_rows)
    top_recent = sorted(period_rows, key=lambda row: str(row["last_completed_at"] or ""), reverse=True)[:12]
    return {"period_days": days,
            "summary": {"total_customers": total_users, "customers_with_completed_toman_orders": customers_with_completed,
                        "customers_without_completed_purchase": no_purchase, "returning_customers": returning,
                        "completed_orders": period_order_total, "period_revenue_toman": period_revenue,
                        "period_customers": len(period_rows), "paid_pending_delivery_orders": paid_pending,
                        "customers_with_purchase_in_last_30_days": active,
                        "customers_31_to_90_days_since_purchase": cooling,
                        "customers_over_90_days_since_purchase": inactive,
                        "cost_snapshot_orders": cost_known,
                        "cost_snapshot_coverage_percent": round(cost_known * 100 / period_order_total, 1) if period_order_total else None},
            "recency_segments": [{"key":"active_30d","label":"خرید در 30 روز اخیر","count":active},
                                 {"key":"cooling_31_90d","label":"31 تا 90 روز از آخرین خرید","count":cooling},
                                 {"key":"inactive_over_90d","label":"بیش از 90 روز بدون خرید","count":inactive},
                                 {"key":"no_completed_purchase","label":"بدون خرید تکمیل‌شده","count":no_purchase}],
            "recent_customers": [{"user_id": int(row["user_id"]), "completed_orders": int(row["completed_orders"] or 0),
                                  "last_completed_at": str(row["last_completed_at"] or ""),
                                  "revenue_toman": int(row["revenue_toman"] or 0)} for row in top_recent],
            "definitions": {"recency_segments_are_descriptive_not_churn_predictions": True,
                            "completed_order_basis": "تأیید پرداخت + زمان تحویل + وضعیت تحویل‌شده",
                            "currencies_are_separate": True,
                            "profit_is_not_net_profit": True}}


def record_customer_intelligence_review(db: Callable[[], Any], admin_id: int, user_id: int, body: dict,
                                        now_fn: Callable[[], str]) -> dict:
    uid = _int(user_id, minimum=1, maximum=9_223_372_036_854_775_807)
    resolution = str(body.get("resolution") or "OBSERVED").strip().upper()
    if resolution not in {"ACCEPTED", "IGNORED", "OVERRIDDEN", "OBSERVED"}:
        raise ValueError("وضعیت بررسی مدیریتی معتبر نیست.")
    note = _text(body.get("admin_note"), 500)
    profile = get_customer_intelligence_profile(db, uid, now_fn=now_fn)
    recommended = profile["next_best_action"]
    date_key = (_parse_dt(now_fn()) or datetime.now(timezone.utc)).date().isoformat()
    decision_key = hashlib.sha256(f"{uid}|{date_key}|{profile['rule_version']}|{recommended['key']}".encode()).hexdigest()[:40]
    now_text = _now_text(now_fn)
    evidence = {"action": recommended, "rfm": profile["rfm"], "churn": profile["churn"],
                "data_confidence": profile["data_confidence"], "period_days": profile["period_days"]}
    with db() as con:
        con.execute("""INSERT OR IGNORE INTO veltra_customer_intelligence_decisions
            (user_id,decision_key,rule_version,recommended_action,evidence_json,confidence_label,resolution,admin_note,actor_admin_id,created_at,updated_at)
            VALUES(?,?,?,?,?,?,?,?,?,?,?)""", (uid, decision_key, profile["rule_version"], recommended["key"],
            json.dumps(evidence, ensure_ascii=False, separators=(",", ":")), profile["data_confidence"]["level"],
            resolution, note, int(admin_id), now_text, now_text))
        con.execute("""UPDATE veltra_customer_intelligence_decisions SET resolution=?,admin_note=?,actor_admin_id=?,updated_at=?
            WHERE user_id=? AND decision_key=?""", (resolution, note, int(admin_id), now_text, uid, decision_key))
        row = con.execute("SELECT id,resolution,recommended_action,created_at,updated_at FROM veltra_customer_intelligence_decisions WHERE user_id=? AND decision_key=?", (uid, decision_key)).fetchone()
    return {"ok": True, "decision": dict(row), "execution": "ثبت بررسی؛ هیچ پیام، تخفیف یا عملیات مالی اجرا نشده است."}


def handle_get(db: Callable[[], Any], user_id: int, route: str, query_string: str,
               require_admin: Callable[[int,str],Any], now_fn: Callable[[],str]) -> tuple[int,dict] | None:
    if route=="/api/miniapp/admin/customer-intelligence":
        require_admin(user_id,"crm")
        params=parse_qs(query_string or "")
        days=_int((params.get("days") or [180])[0],minimum=30,maximum=365)
        return 200,{"ok":True,**get_customer_intelligence_dashboard(db,days,now_fn)}
    intelligence_match=re.fullmatch(r"/api/miniapp/admin/customer-intelligence/users/([1-9][0-9]{0,17})",route)
    if intelligence_match:
        require_admin(user_id,"crm")
        params=parse_qs(query_string or "")
        days=_int((params.get("days") or [180])[0],minimum=30,maximum=365)
        return 200,{"ok":True,**get_customer_intelligence_profile(db,int(intelligence_match.group(1)),days,now_fn)}
    if route=="/api/miniapp/admin/crm":
        require_admin(user_id,"crm")
        params=parse_qs(query_string or "")
        limit=_int((params.get("limit") or [50])[0],minimum=1,maximum=100)
        offset=_int((params.get("offset") or [0])[0],minimum=0,maximum=100000)
        return 200,{"ok":True,**get_crm(db,(params.get("q") or [""])[0],(params.get("segment") or [""])[0],limit,offset,now_fn)}
    crm_match=re.fullmatch(r"/api/miniapp/admin/crm/users/([1-9][0-9]{0,17})",route)
    if crm_match:
        require_admin(user_id,"crm")
        return 200,{"ok":True,**get_crm_customer(db,int(crm_match.group(1)))}
    if route in {"/api/miniapp/admin/suppliers","/api/miniapp/admin/supplier-assignments"}:
        require_admin(user_id,"suppliers")
        data=get_suppliers(db)
        return 200,{"ok":True,**data}
    if route=="/api/miniapp/admin/analytics":
        require_admin(user_id,"analytics")
        params=parse_qs(query_string or "")
        days=_int((params.get("days") or [30])[0],minimum=7,maximum=365)
        return 200,{"ok":True,**get_analytics(db,days)}
    if route=="/api/miniapp/admin/automation":
        require_admin(user_id,"automation")
        return 200,{"ok":True,**get_automation(db)}
    if route=="/api/miniapp/admin/finance/reconciliation":
        require_admin(user_id,"finance")
        return 200,{"ok":True,**get_finance_reconciliation(db)}
    return None


def handle_post(db: Callable[[], Any], user_id: int, route: str, body: dict,
                require_admin: Callable[[int,str],Any], now_fn: Callable[[],str], audit: Callable | None = None,
                method: str = "POST", log_order_event: Callable | None = None) -> tuple[int,dict] | None:
    method = str(method or "POST").upper()
    intelligence_review_match=re.fullmatch(r"/api/miniapp/admin/customer-intelligence/users/([1-9][0-9]{0,17})/review",route)
    if intelligence_review_match and method=="POST":
        require_admin(user_id,"crm")
        return 200,record_customer_intelligence_review(db,user_id,int(intelligence_review_match.group(1)),body,now_fn)
    if route=="/api/miniapp/admin/crm/users" and method=="POST" and body.get("action")=="update":
        require_admin(user_id,"crm")
        uid=_int(body.get("user_id"),minimum=1,maximum=9_223_372_036_854_775_807)
        return 200,update_crm_profile(db,user_id,uid,body,now_fn,audit)
    note_match=re.fullmatch(r"/api/miniapp/admin/crm/users/([1-9][0-9]{0,17})/notes",route)
    if note_match and method=="POST":
        require_admin(user_id,"crm")
        return 201,add_crm_note(db,user_id,int(note_match.group(1)),body,now_fn,audit)
    if route=="/api/miniapp/admin/suppliers" and method=="POST":
        require_admin(user_id,"suppliers")
        return 201,create_supplier(db,user_id,body,now_fn,audit)
    supplier_match=re.fullmatch(r"/api/miniapp/admin/suppliers/([1-9][0-9]{0,8})",route)
    if supplier_match and method=="PATCH":
        require_admin(user_id,"suppliers")
        return 200,update_supplier(db,user_id,int(supplier_match.group(1)),body,now_fn,audit)
    assign_match=re.fullmatch(r"/api/miniapp/admin/orders/([1-9][0-9]{0,17})/supplier",route)
    if assign_match and method=="POST":
        require_admin(user_id,"suppliers")
        return 200,assign_supplier(db,user_id,int(assign_match.group(1)),body,now_fn,audit)
    assignment_match=re.fullmatch(r"/api/miniapp/admin/supplier-assignments/([1-9][0-9]{0,17})",route)
    if assignment_match and method=="PATCH":
        require_admin(user_id,"suppliers")
        return 200,update_supplier_assignment(db,user_id,int(assignment_match.group(1)),body,now_fn,audit,log_order_event)
    rule_match=re.fullmatch(r"/api/miniapp/admin/automation/([a-z_]+)",route)
    if rule_match and method=="PATCH":
        require_admin(user_id,"automation")
        return 200,update_automation_rule(db,user_id,rule_match.group(1),body,now_fn,audit)
    if route=="/api/miniapp/admin/finance/exceptions/resolve" and method=="POST":
        require_admin(user_id,"finance")
        return 200,resolve_payment_exception(db,user_id,body.get("exception_id"),body.get("note"),now_fn,audit)
    return None
