import os
import sys
import unittest
from datetime import date

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from deadline_engine import (  # noqa: E402
    assess,
    band_for,
    days_left,
    deadline_iso,
    plan_order,
    urgency_score,
    validate_gift,
)

TODAY = date(2026, 12, 26)


def gift(**extra):
    base = {
        "item": "wool sweater",
        "store": "Clothing Co",
        "dateISO": "2026-12-02",
        "windowDays": 30,
        "receipt": True,
        "tagsOn": True,
        "opened": False,
        "outcome": "exchange",
        "done": False,
    }
    base.update(extra)
    return base


class DeadlineEngineTest(unittest.TestCase):
    def test_deadline_and_days_left(self):
        self.assertEqual(deadline_iso(gift()), "2027-01-01")
        self.assertEqual(days_left(gift(), TODAY), 6)

    def test_urgency_bands(self):
        self.assertEqual(urgency_score(gift(), TODAY), 55)
        self.assertEqual(band_for(55), "high")
        overdue = gift(dateISO="2026-11-01", receipt=False, opened=True, tagsOn=False)
        self.assertEqual(urgency_score(overdue, TODAY), 100)
        self.assertEqual(band_for(100), "urgent")
        self.assertEqual(urgency_score(gift(outcome="keep"), TODAY), 0)
        self.assertEqual(urgency_score(gift(done=True), TODAY), 0)

    def test_plan_order(self):
        soon = gift(item="soon", dateISO="2026-12-02")
        later = gift(item="later", dateISO="2026-12-24", windowDays=90)
        keeping = gift(item="keeping", outcome="keep")
        done = gift(item="done", done=True)
        ordered = [a["gift"]["item"] for a in plan_order([done, keeping, later, soon], TODAY)]
        self.assertEqual(ordered, ["soon", "later", "keeping", "done"])

    def test_assess_and_validate(self):
        a = assess(gift(), TODAY)
        self.assertEqual(a["deadline"], "2027-01-01")
        self.assertIsNone(validate_gift(gift()))
        self.assertIsNotNone(validate_gift(gift(item="")))
        self.assertIsNotNone(validate_gift(gift(dateISO="2026-13-40")))
        self.assertIsNotNone(validate_gift(gift(windowDays=45)))


if __name__ == "__main__":
    unittest.main()
