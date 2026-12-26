"""SwapWindow serverless coach (Vercel, Python).

Calls Google Gemini gemini-3.5-flash-lite server side only, with the
key in the GEMINI_API_KEY environment variable. Without a key, or on
any failure, returns the labelled DEMO draft (source "demo").
"""
import json
import os
import urllib.request
from datetime import date, timedelta
from http.server import BaseHTTPRequestHandler

BASE = "https://generativelanguage.googleapis.com/v1beta/openai/"
MODEL = "gemini-3.5-flash-lite"


def _days_left(gift):
    try:
        start = date.fromisoformat(str(gift.get("dateISO", "")).strip())
    except ValueError:
        return None
    deadline = start + timedelta(days=int(gift.get("windowDays", 30)))
    return (deadline - date.today()).days


def _score(gift):
    if gift.get("done") or gift.get("outcome") == "keep":
        return 0
    left = _days_left(gift)
    if left is None:
        return 0
    base = 80 if left < 0 else 70 if left <= 3 else 55 if left <= 7 else 40 if left <= 14 else 25 if left <= 30 else 10
    score = base + (0 if gift.get("receipt") else 10) + (5 if gift.get("opened") else 0) + (0 if gift.get("tagsOn") else 5)
    return max(0, min(100, score))


def _band(score):
    return "urgent" if score >= 75 else "high" if score >= 50 else "medium" if score >= 30 else "low"


def demo_coach(kind, gift, note):
    item = str(gift.get("item") or "this gift").removeprefix("Demo:").strip()
    store = gift.get("store") or "your store"
    left = _days_left(gift)
    left_text = ""
    if left is not None and left >= 0:
        left_text = " I believe I am within the return window, with about %d day%s to spare." % (left, "" if left == 1 else "s")
    elif left is not None:
        left_text = " I know the usual window may have just passed, so I wanted to ask while it is still close."
    receipt_text = " I have the gift receipt with me." if gift.get("receipt") else " I do not have the receipt, but I have photo ID with me."
    if kind == "return":
        message = (
            "Hello, I hope you are having a good day. I received this %s as a gift from %s and it is not quite "
            "right for me, so I would like to return it if that is possible.%s%s Store credit would be perfectly "
            "fine. Thank you so much for your help." % (item, store, left_text, receipt_text)
        )
    elif kind == "noreceipt":
        message = (
            "Hello, I hope you are having a good day. This %s was a gift from %s and I would love to exchange it "
            "for a different size or colour. I do not have the receipt, but I have photo ID.%s I completely "
            "understand if store credit at the current price is the option. Thank you for checking."
            % (item, store, left_text)
        )
    else:
        message = (
            "Hello, I hope you are having a good day. I received this %s as a gift from %s and I would love to "
            "exchange it for a different size or colour if one is available.%s%s Thank you so much for your help."
            % (item, store, left_text, receipt_text)
        )
    if note and str(note).strip():
        message += " " + str(note).strip()
    score = _score(gift)
    return {
        "message": message,
        "tips": [
            "This gift scores %d of 100 (%s urgency)." % (score, _band(score)),
            "Bring the item complete, the receipt if you have it, photo ID, and the original payment card if it was your purchase.",
            "Windows vary by store and holiday extensions are common. Check the store policy for the exact last day.",
        ],
        "source": "demo",
        "score": score,
        "band": _band(score),
    }


def live_coach(kind, gift, note, key):
    score = _score(gift)
    prompt = "Gift: %s. Kind: %s. Urgency score %d of 100 (%s).%s" % (
        json.dumps(gift), kind, score, _band(score), (" Note: " + str(note)) if note else ""
    )
    payload = json.dumps({
        "model": MODEL,
        "temperature": 0.6,
        "messages": [
            {"role": "system", "content": "You are a plain words gift return and exchange coach. Reply with ONLY a JSON object with fields message (string under 160 words, polite and concrete; exchange = polite exchange request, return = polite return request, noreceipt = kind request without a receipt) and tips (array of 3 short sentences). Remind that return windows vary by store."},
            {"role": "user", "content": prompt},
        ],
    }).encode()
    req = urllib.request.Request(
        BASE + "chat/completions",
        data=payload,
        headers={"Content-Type": "application/json", "Authorization": "Bearer " + key},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read().decode())
    content = data["choices"][0]["message"]["content"].strip()
    if content.startswith("```"):
        content = content.strip("`")
        if content.startswith("json"):
            content = content[4:]
    parsed = json.loads(content.strip())
    if not parsed.get("message"):
        raise ValueError("No message")
    tips = parsed.get("tips") if isinstance(parsed.get("tips"), list) and parsed["tips"] else demo_coach(kind, gift, note)["tips"]
    return {"message": parsed["message"], "tips": tips, "source": "live", "score": score, "band": _band(score)}


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        length = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(length) if length else b"{}"
        try:
            body = json.loads(raw.decode() or "{}")
        except (ValueError, UnicodeDecodeError):
            body = {}
        kind = body.get("kind") if body.get("kind") in ("exchange", "return", "noreceipt") else "exchange"
        gift = body.get("gift") or {}
        note = body.get("note") or ""
        key = os.environ.get("GEMINI_API_KEY")
        if not key:
            result = demo_coach(kind, gift, note)
        else:
            try:
                result = live_coach(kind, gift, note, key)
            except Exception:
                result = demo_coach(kind, gift, note)
        payload = json.dumps(result).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)
