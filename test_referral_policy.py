import unittest
from datetime import datetime, timedelta, timezone

from referral_policy import (
    COMMISSION_WINDOW_DAYS,
    REFERRAL_COMMISSION_RATES,
    analyze_referral_order_window,
    assess_referral_order,
    referral_rate_for_tier,
)


BASE = datetime(2026, 1, 1, 12, 0, tzinfo=timezone.utc)


def order(order_id, day, *, status="DELIVERED", paid=True, currency="تومان"):
    return {
        "id": order_id,
        "status": status,
        "payment_verified_at": (BASE + timedelta(days=day)).isoformat() if paid else "",
        "delivered_at": (BASE + timedelta(days=day)).isoformat(),
        "currency": currency,
    }


class ReferralPolicyTests(unittest.TestCase):
    def test_exact_approved_vip_rates(self):
        self.assertEqual(
            [referral_rate_for_tier(k)["rate_pct"] for k in ("regular", "silver", "gold", "platinum", "diamond")],
            [2.0, 3.0, 4.0, 5.0, 6.0],
        )
        self.assertEqual(len(REFERRAL_COMMISSION_RATES), 5)

    def test_first_three_completed_purchases_qualify(self):
        orders = [order(14, 50), order(12, 1), order(13, 30), order(15, 60)]
        first = assess_referral_order(orders, 12)
        third = assess_referral_order(orders, 14)
        fourth = assess_referral_order(orders, 15)
        self.assertTrue(first["eligible"])
        self.assertTrue(third["eligible"])
        self.assertEqual(third["purchase_number"], 3)
        self.assertFalse(fourth["eligible"])
        self.assertEqual(fourth["status"], "ORDER_LIMIT_REACHED")

    def test_90_day_window_includes_day_90_but_not_day_91(self):
        orders = [order(1, 0), order(2, 90), order(3, 91)]
        self.assertTrue(assess_referral_order(orders, 2)["eligible"])
        result = assess_referral_order(orders, 3)
        self.assertFalse(result["eligible"])
        self.assertEqual(result["status"], "WINDOW_EXPIRED")
        self.assertEqual(COMMISSION_WINDOW_DAYS, 90)

    def test_failed_cancelled_refunded_and_non_toman_orders_do_not_consume_slots(self):
        orders = [
            order(1, 0, paid=False),
            order(2, 1, status="REFUNDED"),
            order(3, 2, currency="XTR"),
            order(4, 3),
            order(5, 4),
            order(6, 5),
            order(7, 6),
        ]
        self.assertTrue(assess_referral_order(orders, 4)["eligible"])
        self.assertEqual(assess_referral_order(orders, 7)["status"], "ORDER_LIMIT_REACHED")

    def test_refunded_completed_order_keeps_its_historical_slot(self):
        orders = [
            order(1, 0, status="REFUNDED"),
            order(2, 10),
            order(3, 20),
            order(4, 30),
        ]
        first = assess_referral_order(orders, 1)
        second = assess_referral_order(orders, 2)
        fourth = assess_referral_order(orders, 4)
        self.assertFalse(first["eligible"])
        self.assertEqual(first["status"], "REFUNDED")
        self.assertEqual(second["purchase_number"], 2)
        self.assertTrue(second["eligible"])
        self.assertEqual(fourth["purchase_number"], 4)
        self.assertFalse(fourth["eligible"])
        self.assertEqual(fourth["status"], "ORDER_LIMIT_REACHED")

    def test_refunded_first_purchase_does_not_restart_90_day_window(self):
        orders = [order(1, 0, status="REFUNDED"), order(2, 91)]
        result = assess_referral_order(orders, 2)
        self.assertEqual(result["first_purchase_order_id"], 1)
        self.assertFalse(result["eligible"])
        self.assertEqual(result["status"], "WINDOW_EXPIRED")

    def test_same_timestamp_uses_order_id_as_stable_tiebreaker(self):
        orders = [order(3, 0), order(1, 0), order(2, 0)]
        analysis = analyze_referral_order_window(orders)
        self.assertEqual([x["order_id"] for x in analysis["eligible_orders"]], [1, 2, 3])

    def test_unparseable_delivery_time_fails_closed(self):
        malformed = order(9, 0)
        malformed["delivered_at"] = "not-a-date"
        self.assertFalse(assess_referral_order([malformed], 9)["eligible"])


if __name__ == "__main__":
    unittest.main()
