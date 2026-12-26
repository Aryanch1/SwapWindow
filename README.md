# SwapWindow

A gift return and exchange window tracker for the post holiday rush.
Log each gift (item, store, purchase or gift date, receipt yes or no,
tags on, opened, desired outcome return, exchange or keep) and
SwapWindow computes the store return deadline from common window
lengths (30, 60 or 90 days), an urgency score and days left, an
ordered action plan grouped by store with a bring list per item, and
a plain words coach that drafts a polite exchange request message.

Built for anyone staring at a pile of holiday gifts on December 26
wondering which return window closes first.

## Live and design links

- Live web app: TODO (added at publish time)
- Figma design: https://www.figma.com/design/1rO9ahGasqk7IkuWxhOfJa

## Features

- Deadline calendar ribbon hero: the next 90 days with a tappable
  gift pin per deadline, plus due this week and urgent counts.
- Windows timeline sorted by days left, with big days left numbers,
  urgency bands and last day dates.
- Add gift form with window length, receipt, tags, opened and
  outcome selectors. Fresh selections every visit.
- Action plan: what to return first, grouped by store for one trip,
  with a per item bring list checklist (receipt or ID, tags,
  packaging, payment card).
- Plain words coach: polite exchange, return and no receipt message
  drafts, labelled DEMO on device until the server backend is
  connected.
- Three clearly labelled, removable demo gifts on first open.
- Accounts from day one: welcome gate with Continue with Google,
  Create account, Log in with forgot password, and Continue without
  an account. Guest mode is per visit only; signed in users stay
  signed in. Profile name and picture editing in Settings.
- History of added gifts and coach drafts with one tap reuse and a
  clear history control.
- Premium plum and coral design, Archivo display type, glass cards,
  spring press effects, gift box lid lifting refresh motif, and
  responsive layouts for phones, foldables, tablets and desktop.

## Run it

```bash
npm install
npm run web        # web
npm run android    # Android via Expo
npm run ios        # iOS via Expo Go
npm test           # deadline engine tests
python3 -m unittest discover -s backend/tests -v
```

## Tech stack

- React Native + Expo (SDK 58) + TypeScript, expo-router, one
  codebase for Android, iOS and web.
- Python backend (even day rotation): `backend/deadline_engine.py`
  plus Vercel serverless `api/coach.py` and `api/health.py`.
  the Python `api/coach.py` is the deployed coach route
  consistency; deploy only one as `/api/coach`.
- Google Gemini `gemini-3.5-flash-lite` called server side only,
  key in the `GEMINI_API_KEY` environment variable, never in app
  code. Without a key the coach uses a labelled DEMO engine.
- Firebase Auth and Firestore wiring (platform split
  `lib/firebase.ts` / `lib/firebase.native.ts`) ready for the app
  project; until configured the app runs in local and guest mode.

Return windows vary by store, item and season, and holiday
extensions are common. SwapWindow is a planning aid; always check
the store policy or your receipt for the exact last day.

## License

MIT License. Copyright (c) 2026 Aryanmouli Cherupalli.
