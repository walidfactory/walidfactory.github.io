import { db, ensureSchema } from './_db.js';
import { timingSafeEqual } from 'node:crypto';

// Download the member list as CSV: /api/export?key=<ADMIN_KEY>
function same(a, b) {
  const x = Buffer.from(String(a)); const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}
const cell = (v) => {
  let s = v == null ? '' : String(v instanceof Date ? v.toISOString() : v);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // stop spreadsheet formulas
  return '"' + s.replace(/"/g, '""') + '"';
};

export default async function handler(req, res) {
  const key = process.env.ADMIN_KEY;
  if (!key || !same(req.query.key || '', key)) return res.status(401).send('unauthorized');
  const sql = db();
  if (!sql) return res.status(503).send('no database');
  await ensureSchema(sql);
  const rows = await sql`SELECT member_no, name, email, goal, country, free_until, created_at
                         FROM members ORDER BY member_no NULLS LAST, created_at`;
  const head = ['member_no', 'name', 'email', 'goal', 'country', 'free_until', 'created_at'];
  const csv = '﻿' + [head.join(','), ...rows.map((r) => head.map((h) => cell(r[h])).join(','))].join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="walidfactory-members.csv"');
  res.status(200).send(csv);
}
