# Walid Factory app (version 1)

Arabic, mobile-first web app that can be installed to the home screen (PWA).

- `public/` – the app itself (no build step). Content lives in `public/content.json`.
- `api/members.js` – seat counter (`GET`) and free sign-up for the first 1,000 (`POST`).
- `api/export.js` – member list as CSV: `/api/export?key=<ADMIN_KEY>`.
- `api/_schema.js` – database tables. Created automatically on first request. Includes
  `food_logs` and `workouts` for the logging feature in version 2.

Hosting: Vercel project with root directory `app`. Needs a Postgres database
(`DATABASE_URL`, e.g. Neon from the Vercel Marketplace) and an `ADMIN_KEY` env variable.
