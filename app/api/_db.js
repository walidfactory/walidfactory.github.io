import { neon } from '@neondatabase/serverless';
import SCHEMA from './_schema.js';

export const CAP = 1000;

let sqlClient;
let ready;

export function db() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) return null;
  sqlClient ||= neon(url);
  return sqlClient;
}

// Create tables on first use, so setup needs no manual step.
export async function ensureSchema(sql) {
  ready ||= (async () => {
    const ddl = SCHEMA
      .split('\n').filter((l) => !l.trim().startsWith('--')).join('\n');
    for (const stmt of ddl.split(';').map((s) => s.trim()).filter(Boolean)) {
      await sql.query(stmt);
    }
  })().catch((e) => { ready = null; throw e; });
  return ready;
}

export async function taken(sql) {
  const rows = await sql`SELECT count(*)::int AS n FROM members WHERE member_no IS NOT NULL`;
  return rows[0].n;
}
