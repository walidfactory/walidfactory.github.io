import { db, ensureSchema, taken, CAP } from './_db.js';

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
const GOALS = new Set(['lose', 'muscle', 'fitness']);

// Only known, small settings are kept: heart-rate zones and the own workout.
const int = (v, lo, hi) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= lo && n <= hi ? n : null; };
function cleanPrefs(p) {
  p = p && typeof p === 'object' ? p : {};
  const out = {};
  if (p.hr && typeof p.hr === 'object') out.hr = { age: int(p.hr.age, 10, 90), max: int(p.hr.max, 120, 230), rest: int(p.hr.rest, 30, 100) };
  if (p.custom && typeof p.custom === 'object') {
    const c = { work: int(p.custom.work, 5, 3600), rest: int(p.custom.rest, 0, 3600), reps: int(p.custom.reps, 1, 99), cooldown: int(p.custom.cooldown, 0, 1800) };
    if (c.work !== null && c.reps !== null) out.custom = { ...c, rest: c.rest ?? 0, cooldown: c.cooldown ?? 0 };
  }
  return out;
}

function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch { return {}; }
}

export default async function handler(req, res) {
  const sql = db();
  if (!sql) return res.status(503).json({ error: 'no_db' });
  try {
    await ensureSchema(sql);

    if (req.method === 'GET') {
      const n = await taken(sql);
      res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
      return res.status(200).json({ taken: n, cap: CAP, left: Math.max(0, CAP - n) });
    }

    if (req.method !== 'POST') return res.status(405).json({ error: 'method' });

    const b = body(req);
    if (b.website) return res.status(200).json({ ok: true }); // honeypot for bots
    const email = String(b.email || '').trim().toLowerCase();

    // Log in on a new phone or browser: membership is found by e-mail. This only
    // unlocks free member content; a code by e-mail comes with the logging feature.
    if (b.action === 'login') {
      if (!EMAIL.test(email)) return res.status(400).json({ error: 'email' });
      const rows = await sql`SELECT name, goal, member_no, free_until, prefs FROM members WHERE email = ${email}`;
      if (!rows.length) return res.status(404).json({ error: 'not_found' });
      const m = rows[0];
      return res.status(200).json({ ok: true, name: m.name, goal: m.goal, memberNo: m.member_no, freeUntil: m.free_until, prefs: cleanPrefs(m.prefs) });
    }
    if (b.action === 'prefs') {
      if (!EMAIL.test(email)) return res.status(400).json({ error: 'email' });
      const rows = await sql`UPDATE members SET prefs = ${JSON.stringify(cleanPrefs(b.prefs))}::jsonb WHERE email = ${email} RETURNING email`;
      if (!rows.length) return res.status(404).json({ error: 'not_found' });
      return res.status(200).json({ ok: true });
    }

    const name = String(b.name || '').trim().slice(0, 60);
    const goal = GOALS.has(b.goal) ? b.goal : null;
    const country = String(b.country || '').trim().slice(0, 40) || null;
    if (!EMAIL.test(email)) return res.status(400).json({ error: 'email' });
    if (!name) return res.status(400).json({ error: 'name' });
    if (b.consent !== true) return res.status(400).json({ error: 'consent' });

    // Lock so two sign-ups at the same moment cannot get the same number.
    const [, inserted, rows] = await sql.transaction([
      sql`SELECT pg_advisory_xact_lock(4210001)`,
      sql`INSERT INTO members (email, name, goal, country, member_no, free_until)
          SELECT ${email}, ${name}, ${goal}, ${country},
                 CASE WHEN c.n < ${CAP} THEN c.n + 1 END,
                 CASE WHEN c.n < ${CAP} THEN (now() + interval '1 year')::date END
          FROM (SELECT count(*)::int AS n FROM members WHERE member_no IS NOT NULL) c
          ON CONFLICT (email) DO NOTHING
          RETURNING member_no, free_until`,
      sql`SELECT name, member_no, free_until, prefs FROM members WHERE email = ${email}`,
    ]);
    const isNew = inserted.length > 0;
    const m = rows[0];
    return res.status(200).json({
      ok: true,
      memberNo: m.member_no,
      freeUntil: m.free_until,
      existing: !isNew,
      founding: m.member_no != null,
      name: m.name,
      prefs: isNew ? null : cleanPrefs(m.prefs),
    });
  } catch (e) {
    console.error('members', e);
    return res.status(500).json({ error: 'server' });
  }
}
