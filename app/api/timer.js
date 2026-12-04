// Shared interval-timer sessions.
//
// The leader creates a session and gets a 4-digit code plus a secret token.
// Friends join with the code. Every phone works out the current phase itself
// from the same start time (server clock), so all of them beep together.
// The server is only needed when someone starts, pauses, resets or joins.
//
//   GET  /api/timer?code=1234                       -> session
//   POST /api/timer { action: 'create', program }   -> session + token
//   POST /api/timer { action: 'start' | 'pause' | 'reset', code, token }
//   POST /api/timer { action: 'program', code, token, program }  (only when idle)
//   POST /api/timer { action: 'seek', code, token, deltaMs }      (jump forward/back)
//
// Every answer carries serverNow (ms), which phones use to line up their clocks.
import { randomInt, randomBytes, timingSafeEqual } from 'node:crypto';
import { db, ensureSchema } from './_db.js';

const ACTIONS = new Set(['create', 'start', 'pause', 'reset', 'program', 'seek']);
const LEAD_S = 10; // "get ready" seconds before every start; must match public/timer.js
const LIFETIME = '12 hours';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(v) || 0)));
function cleanProgram(p) {
  p = p && typeof p === 'object' ? p : {};
  return {
    warmup: clamp(p.warmup, 0, 1800),
    work: clamp(p.work, 5, 3600),
    rest: clamp(p.rest, 0, 3600),
    reps: clamp(p.reps, 1, 99),
    cooldown: clamp(p.cooldown, 0, 1800),
  };
}
const cleanCode = (c) => String(c ?? '').replace(/\D/g, '').slice(0, 4);

function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch { return {}; }
}

function sameToken(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && x.length > 0 && timingSafeEqual(x, y);
}

const out = (row) => ({
  code: row.code,
  state: row.state,
  startedAt: Number(row.started_at) || 0,
  pausedMs: Number(row.paused_ms) || 0,
  program: cleanProgram(row.program),
  serverNow: Date.now(),
});

export default async function handler(req, res) {
  const sql = db();
  if (!sql) return res.status(503).json({ error: 'no_db' });
  try {
    await ensureSchema(sql);

    if (req.method === 'GET') {
      const code = cleanCode(new URL(req.url, 'http://x').searchParams.get('code'));
      if (code.length !== 4) return res.status(400).json({ error: 'code' });
      const rows = await sql`SELECT * FROM timer_sessions
        WHERE code = ${code} AND updated_at > now() - ${LIFETIME}::interval`;
      if (!rows.length) return res.status(404).json({ error: 'not_found' });
      return res.status(200).json(out(rows[0]));
    }

    if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
    const b = body(req);
    const action = String(b.action || '');
    if (!ACTIONS.has(action)) return res.status(400).json({ error: 'action' });

    if (action === 'create') {
      const program = JSON.stringify(cleanProgram(b.program));
      const token = randomBytes(16).toString('hex');
      await sql`DELETE FROM timer_sessions WHERE updated_at < now() - ${LIFETIME}::interval`;
      for (let i = 0; i < 10; i++) {
        const code = String(randomInt(0, 10000)).padStart(4, '0');
        const rows = await sql`INSERT INTO timer_sessions (code, token, program)
          VALUES (${code}, ${token}, ${program}::jsonb)
          ON CONFLICT (code) DO NOTHING RETURNING *`;
        if (rows.length) return res.status(200).json({ ...out(rows[0]), token });
      }
      return res.status(503).json({ error: 'busy' });
    }

    const code = cleanCode(b.code);
    const rows = await sql`SELECT * FROM timer_sessions
      WHERE code = ${code} AND updated_at > now() - ${LIFETIME}::interval`;
    if (!rows.length) return res.status(404).json({ error: 'not_found' });
    const s = rows[0];
    if (!sameToken(b.token, s.token)) return res.status(403).json({ error: 'token' });

    const now = Date.now();
    let state = s.state;
    let startedAt = Number(s.started_at) || 0;
    let pausedMs = Number(s.paused_ms) || 0;
    let program = cleanProgram(s.program);

    if (action === 'start' && state !== 'running') {
      startedAt = now - (state === 'paused' ? pausedMs : 0);
      state = 'running';
    } else if (action === 'pause' && state === 'running') {
      pausedMs = Math.max(0, now - startedAt);
      state = 'paused';
    } else if (action === 'reset') {
      state = 'idle'; startedAt = 0; pausedMs = 0;
    } else if (action === 'seek' && state !== 'idle') {
      const d = clamp(b.deltaMs, -3600000, 3600000);
      const total = (LEAD_S + program.warmup + program.reps * program.work + (program.reps - 1) * program.rest + program.cooldown) * 1000;
      const el = Math.min(total, Math.max(0, (state === 'running' ? now - startedAt : pausedMs) + d));
      if (state === 'running') startedAt = now - el; else pausedMs = el;
    } else if (action === 'program') {
      if (state !== 'idle') return res.status(409).json({ error: 'running' });
      program = cleanProgram(b.program);
    }

    const up = await sql`UPDATE timer_sessions
      SET state = ${state}, started_at = ${startedAt}, paused_ms = ${pausedMs},
          program = ${JSON.stringify(program)}::jsonb, updated_at = now()
      WHERE code = ${code} RETURNING *`;
    return res.status(200).json(out(up[0]));
  } catch (e) {
    console.error('timer', e);
    return res.status(500).json({ error: 'server' });
  }
}
