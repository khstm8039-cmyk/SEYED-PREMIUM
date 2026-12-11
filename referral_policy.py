"""Deterministic referral eligibility rules used by the NEXFAI backend.

This module is intentionally independent from the bot and SQLite runtime so its
financial eligibility rules can be tested without touching a production database.
"""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any, Iterable

REFERRAL_COMMISSION_RATES = {
    "regular": {"key": "regular", "label": "برنز", "rate_pct": 2.0, "min_points": 0},
    "silver": {"key": "silver", "label": "نقره‌ای", "rate_pct": 3.0, "min_points": 1000},
    "gold": {"key": "gold", "label": "طلایی", "rate_pct": 4.0, "min_points": 3000},
    "platinum": {"key": "platinum", "label": "پلاتینیوم", "rate_pct": 5.0, "min_points": 5000},
    "diamond": {"key": "diamond", "label": "الماس", "rate_pct": 6.0, "min_points": 10000},
}

DELIVERED_STATUSES = {
    "DELIVERED", "FULFILLED", "COMPLETE", "COMPLETED",
    "تحویل‌شده", "تحویل شده", "تکمیل شد", "تکمیل‌شده",
}
REFUNDED_STATUSES = {
    "REFUNDED", "REFUNDED_FULL", "RETURNED", "استرداد شده", "مسترد شده", "مرجوع شده",
}
TOMAN_CURRENCIES = {"تومان", "toman", "irt"}
MAX_COMMISSION_ORDERS = 3
COMMISSION_WINDOW_DAYS = 90


def referral_rate_for_tier(tier_key: Any) -> dict[str, Any]:
    """Return a defensive copy of the fixed 2–6% tier rate table."""
    key = str(tier_key or "regular").strip().lower()
    return dict(REFERRAL_COMMISSION_RATES.get(key, REFERRAL_COMMISSION_RATES["regular"]))


def _timestamp(value: Any) -> datetime | None:
    raw = str(value or "").strip()
    if not raw:
        return None
    try:
        parsed = datetime.fromisoformat(raw.replace("Z", "+00:00"))
    except (TypeError, ValueError):
        return None
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed.astimezone(timezone.utc)


def order_is_eligible_purchase(row: dict[str, Any]) -> bool:
    """A qualifying purchase is paid, delivered, completed and denominated in Toman."""
    status = str(row.get("status") or "").strip().upper()
    currency = str(row.get("currency") or "تومان").strip().lower()
    return bool(
        str(row.get("payment_verified_at") or "").strip()
        and _timestamp(row.get("delivered_at")) is not None
        and status in {item.upper() for item in DELIVERED_STATUSES}
        and currency in TOMAN_CURRENCIES
    )


def order_was_completed_purchase(row: dict[str, Any]) -> bool:
    """Whether the order historically reached paid delivery, even if refunded later.

    A later refund reverses its reward/commission but must not renumber the
    referred user's historical purchase slots or restart the 90-day clock.
    """
    status = str(row.get("status") or "").strip().upper()
    completed = {item.upper() for item in DELIVERED_STATUSES}
    refunded = {item.upper() for item in REFUNDED_STATUSES}
    return bool(
        str(row.get("payment_verified_at") or "").strip()
        and _timestamp(row.get("delivered_at")) is not None
        and currency_is_toman(row.get("currency"))
        and (status in completed or status in refunded)
    )


def currency_is_toman(value: Any) -> bool:
    return str(value or "تومان").strip().lower() in TOMAN_CURRENCIES


def analyze_referral_order_window(
    orders: Iterable[dict[str, Any]],
    *,
    window_days: int = COMMISSION_WINDOW_DAYS,
    max_orders: int = MAX_COMMISSION_ORDERS,
) -> dict[str, Any]:
    """Return ordered qualification snapshots for all eligible purchases.

    All valid paid/completed Toman purchases are ordered by their actual delivery
    timestamp (then order ID). The first starts a 90-day window. Only purchases
    numbered one through three and completed no later than the window end qualify.
    """
    candidates: list[tuple[datetime, int, dict[str, Any]]] = []
    for raw in orders:
        row = dict(raw)
        if not order_was_completed_purchase(row):
            continue
        delivered_at = _timestamp(row.get("delivered_at"))
        try:
            order_id = int(row.get("id") or 0)
        except (TypeError, ValueError, OverflowError):
            continue
        if delivered_at is None or order_id <= 0:
            continue
        candidates.append((delivered_at, order_id, row))
    candidates.sort(key=lambda item: (item[0], item[1]))
    if not candidates:
        return {
            "first_purchase_order_id": None,
            "first_purchase_at": "",
            "window_expires_at": "",
            "eligible_purchase_count": 0,
            "eligible_orders": [],
        }

    first_dt, first_id, _ = candidates[0]
    expires_dt = first_dt + timedelta(days=max(1, int(window_days)))
    eligible_orders: list[dict[str, Any]] = []
    for index, (order_dt, order_id, row) in enumerate(candidates, start=1):
        within_count = index <= max(1, int(max_orders))
        within_window = order_dt <= expires_dt
        status = str(row.get("status") or "").strip().upper()
        refunded = status in {item.upper() for item in REFUNDED_STATUSES}
        eligible = within_count and within_window and not refunded
        reason = ("REFUNDED" if refunded else "ELIGIBLE") if within_count and within_window else (
            "ORDER_LIMIT_REACHED" if not within_count else "WINDOW_EXPIRED"
        )
        eligible_orders.append({
            "order_id": order_id,
            "purchase_number": index,
            "delivered_at": str(row.get("delivered_at") or ""),
            "eligible": eligible,
            "reason": reason,
        })
    return {
        "first_purchase_order_id": first_id,
        "first_purchase_at": first_dt.isoformat(timespec="seconds"),
        "window_expires_at": expires_dt.isoformat(timespec="seconds"),
        "eligible_purchase_count": sum(1 for item in eligible_orders if item["eligible"]),
        "eligible_orders": eligible_orders,
    }


def assess_referral_order(
    orders: Iterable[dict[str, Any]],
    current_order_id: Any,
    *,
    window_days: int = COMMISSION_WINDOW_DAYS,
    max_orders: int = MAX_COMMISSION_ORDERS,
) -> dict[str, Any]:
    """Return the immutable eligibility decision for one order."""
    try:
        current_id = int(current_order_id)
    except (TypeError, ValueError, OverflowError):
        current_id = 0
    analysis = analyze_referral_order_window(orders, window_days=window_days, max_orders=max_orders)
    current = next((item for item in analysis["eligible_orders"] if item["order_id"] == current_id), None)
    if current is None:
        return {**analysis, "eligible": False, "status": "INVALID_ORDER", "purchase_number": None}
    return {
        **analysis,
        "eligible": bool(current["eligible"]),
        "status": current["reason"],
        "purchase_number": int(current["purchase_number"]),
        "current_order_delivered_at": current["delivered_at"],
    }
