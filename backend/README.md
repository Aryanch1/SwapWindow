# SwapWindow backend (Python)

Even day-of-month backend for SwapWindow, in Python.

- `deadline_engine.py` mirrors the app deadline and urgency rules in
  `lib/swap.ts`: deadline from purchase or gift date plus a 30, 60 or
  90 day window, urgency score, band, plan order and validation.
- `../api/coach.py` and `../api/health.py` are the Vercel serverless
  endpoints. The coach calls Google Gemini `gemini-3.5-flash-lite`
  server side only, with the key in the `GEMINI_API_KEY` environment
  variable, and returns a labelled DEMO draft when no key is set.
  `../api/coach.py` is the deployed coach route on Vercel
  consistency; either one can serve `/api/coach`, never both at once.
- Tests: `python3 -m unittest discover -s backend/tests -v`

Copyright (c) 2026 Aryanmouli Cherupalli. MIT License.
