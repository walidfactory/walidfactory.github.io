// Database schema (Postgres / Neon). Runs automatically on first request.
export default `
-- Walid Factory app: database schema (Postgres / Neon).
-- api/_db.js runs this automatically, so nothing has to be done by hand.

-- Members. The first 1,000 get a member_no (1–1000) and a free year (free_until).
-- Everyone after that is saved too, with member_no = NULL (waiting list).
CREATE TABLE IF NOT EXISTS members (
  id          BIGSERIAL PRIMARY KEY,
  email       TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  goal        TEXT,                -- 'lose' | 'muscle' | 'fitness'
  country     TEXT,
  member_no   INTEGER UNIQUE,      -- 1..1000 = founding member, NULL = waiting list
  free_until  DATE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Version 2 (logging, "Strava with calorie counting"). Created now so the
-- shape is fixed; the app does not write to these yet.
CREATE TABLE IF NOT EXISTS food_logs (
  id          BIGSERIAL PRIMARY KEY,
  member_id   BIGINT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  eaten_at    TIMESTAMPTZ NOT NULL,
  meal        TEXT,                -- 'breakfast' | 'lunch' | 'dinner' | 'snack'
  food        TEXT NOT NULL,
  grams       NUMERIC,
  kcal        NUMERIC,
  protein_g   NUMERIC,
  carbs_g     NUMERIC,
  fat_g       NUMERIC,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS food_logs_member_time ON food_logs (member_id, eaten_at);

CREATE TABLE IF NOT EXISTS workouts (
  id           BIGSERIAL PRIMARY KEY,
  member_id    BIGINT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  started_at   TIMESTAMPTZ NOT NULL,
  kind         TEXT NOT NULL,      -- 'run' | 'walk' | 'strength' | 'cycle' | ...
  duration_s   INTEGER,
  distance_m   INTEGER,
  steps        INTEGER,
  kcal         NUMERIC,
  notes        TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS workouts_member_time ON workouts (member_id, started_at);
`;
