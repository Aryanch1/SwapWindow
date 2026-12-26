"""SwapWindow deadline engine (Python mirror of lib/swap.ts).

Deadline = purchase/gift date + chosen window (30/60/90 days).
Urgency 0..100: days-left base (overdue 80, <=3 days 70, <=7 55,
<=14 40, <=30 25, else 10), plus no receipt 10, opened 5, tags
removed 5. Keep or done gifts score 0. Bands: urgent 75+, high 50+,
medium 30+, low below 30.
"""
from datetime import date, timedelta


def parse_iso(value):
    try:
        return date.fromisoformat(str(value).strip())
    except (ValueError, TypeError):
        return None


def deadline_iso(gift):
    start = parse_iso(gift.get("dateISO", ""))
    if start is None:
        return None
    return (start + timedelta(days=int(gift.get("windowDays", 30)))).isoformat()


def days_left(gift, today=None):
    dl = parse_iso(deadline_iso(gift) or "")
    if dl is None:
        return None
    return (dl - (today or date.today())).days


def urgency_score(gift, today=None):
    if gift.get("done") or gift.get("outcome") == "keep":
        return 0
    left = days_left(gift, today)
    if left is None:
        return 0
    if left < 0:
        base = 80
    elif left <= 3:
        base = 70
    elif left <= 7:
        base = 55
    elif left <= 14:
        base = 40
    elif left <= 30:
        base = 25
    else:
        base = 10
    score = base
    if not gift.get("receipt"):
        score += 10
    if gift.get("opened"):
        score += 5
    if not gift.get("tagsOn"):
        score += 5
    return max(0, min(100, score))


def band_for(score):
    if score >= 75:
        return "urgent"
    if score >= 50:
        return "high"
    if score >= 30:
        return "medium"
    return "low"


def assess(gift, today=None):
    score = urgency_score(gift, today)
    return {
        "gift": gift,
        "score": score,
        "band": band_for(score),
        "deadline": deadline_iso(gift),
        "left": days_left(gift, today),
    }


def plan_order(gifts, today=None):
    def rank(g):
        return 2 if g.get("done") else 1 if g.get("outcome") == "keep" else 0

    assessed = [assess(g, today) for g in gifts]
    return sorted(
        assessed,
        key=lambda a: (
            rank(a["gift"]),
            a["left"] if a["left"] is not None else 9999,
            -a["score"],
        ),
    )


def validate_gift(gift):
    if not str(gift.get("item", "")).strip():
        return 'Add the gift item first, for example "wool sweater".'
    if not str(gift.get("store", "")).strip():
        return "Add the store so the plan can group your trip."
    if parse_iso(gift.get("dateISO", "")) is None:
        return "Use a real date like 2026-12-25 for the purchase or gift date."
    if int(gift.get("windowDays", 0)) not in (30, 60, 90):
        return "Pick a 30, 60 or 90 day return window."
    return None
