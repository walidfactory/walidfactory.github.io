# Walid Factory app (version 1)

Arabic, mobile-first web app that can be installed to the home screen (PWA).

- `public/` – the app itself (no build step). Content lives in `public/content.json`.
- `api/members.js` – seat counter (`GET`) and free sign-up for the first 1,000 (`POST`).
- `api/export.js` – member list as CSV: `/api/export?key=<ADMIN_KEY>`.
- `api/timer.js` – shared sessions for the interval timer (`#/timer`). The leader gets
  a 4-digit code, friends join with it, and every phone beeps at the same moment.
  Page code: `public/timer.js` (Arabic and English).
- `api/_schema.js` – database tables. Created automatically on first request. Includes
  `food_logs` and `workouts` for the logging feature in version 2, and
  `timer_sessions` for the interval timer.

Hosting: Vercel project with root directory `app`. Needs a Postgres database
(`DATABASE_URL`, e.g. Neon from the Vercel Marketplace) and an `ADMIN_KEY` env variable.
