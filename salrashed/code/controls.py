"""Three monitoring checks for a quarry and asphalt company. Demo data only.

Run: python3 controls.py
"""
from collections import defaultdict
from datetime import date, timedelta

WEIGHT_LIMIT_T = 45.0
THRESHOLD = 0.01        # related party total against annual revenue
WINDOW = timedelta(days=30)


def overweight(loads, limit=WEIGHT_LIMIT_T):
    """Loads above the limit, heaviest first."""
    return sorted((x for x in loads if x["tonnes"] > limit), key=lambda x: -x["tonnes"])


def related_party(orders, parties, revenue):
    """Orders from related parties that are unreleased, plus parties that reach the threshold."""
    related = [o for o in orders if o["vendor"] in parties]
    totals = defaultdict(float)
    for o in related:
        totals[o["vendor"]] += o["amount"]
    return (
        [o for o in related if not o["released"]],
        {v: t / revenue for v, t in totals.items() if t / revenue >= THRESHOLD},
    )


def possible_split(orders, approval_limit):
    """Vendors whose orders each stay under the approval limit but pass it together within 30 days."""
    by_vendor = defaultdict(list)
    for o in orders:
        if o["amount"] < approval_limit:
            by_vendor[o["vendor"]].append(o)
    found = set()
    for vendor, items in by_vendor.items():
        items.sort(key=lambda o: o["date"])
        for i, first in enumerate(items):
            group = [o for o in items[i:] if o["date"] - first["date"] <= WINDOW]
            if len(group) > 1 and sum(o["amount"] for o in group) >= approval_limit:
                found.add(vendor)
    return found


if __name__ == "__main__":
    loads = [{"truck": "T-118", "tonnes": 43.9}, {"truck": "T-402", "tonnes": 47.2}]
    d = date(2026, 12, 1)
    orders = [
        {"po": "45001", "vendor": "V10", "amount": 4_200_000, "released": True, "date": d},
        {"po": "45002", "vendor": "V10", "amount": 2_600_000, "released": False, "date": d + timedelta(9)},
        {"po": "45003", "vendor": "V77", "amount": 480_000, "released": True, "date": d + timedelta(2)},
        {"po": "45004", "vendor": "V77", "amount": 470_000, "released": True, "date": d + timedelta(5)},
    ]
    assert [x["truck"] for x in overweight(loads)] == ["T-402"]
    unreleased, reached = related_party(orders, {"V10"}, 600_000_000)
    assert [o["po"] for o in unreleased] == ["45002"] and round(reached["V10"], 4) == 0.0113
    assert possible_split(orders, 500_000) == {"V77"}
    print("All checks passed")
