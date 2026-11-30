import { db, ensureSchema, taken, CAP } from './_db.js';

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
const GOALS = new Set(['lose', 'muscle', 'fitness']);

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
      sql`SELECT member_no, free_until FROM members WHERE email = ${email}`,
    ]);
    const isNew = inserted.length > 0;
    const m = rows[0];
    return res.status(200).json({
      ok: true,
      memberNo: m.member_no,
      freeUntil: m.free_until,
      existing: !isNew,
      founding: m.member_no != null,
    });
  } catch (e) {
    console.error('members', e);
    return res.status(500).json({ error: 'server' });
  }
}
