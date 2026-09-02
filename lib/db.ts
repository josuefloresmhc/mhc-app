// Neon Postgres access layer. Uses the HTTP-based serverless driver so it works
// on Vercel's serverless (Node) runtime without connection pooling headaches.
//
// All access decisions read from here — this is the single source of truth for
// "does this customer currently have access", replacing the old per-browser
// signed cookie.

import { neon } from "@neondatabase/serverless";

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  return neon(url);
}

/**
 * Returns the access expiry (epoch ms) for an email, or null if there is no
 * grant on record. The caller compares against Date.now() to decide access.
 */
export async function getAccessExpiry(email: string): Promise<number | null> {
  const sql = getSql();
  const rows = (await sql`
    select expires_at from access_grants where email = ${email} limit 1
  `) as { expires_at: string | number }[];
  if (rows.length === 0) return null;
  return Number(rows[0].expires_at);
}

/** Creates or extends a customer's access to expire at `expiresAt` (epoch ms). */
export async function grantAccess(email: string, expiresAt: number): Promise<void> {
  const sql = getSql();
  await sql`
    insert into access_grants (email, expires_at, updated_at)
    values (${email}, ${expiresAt}, now())
    on conflict (email)
    do update set expires_at = ${expiresAt}, updated_at = now()
  `;
}

/** Stores (or replaces) the active login code for an email. Resets attempts. */
export async function saveLoginCode(
  email: string,
  codeHash: string,
  expiresAt: number,
): Promise<void> {
  const sql = getSql();
  await sql`
    insert into login_codes (email, code_hash, expires_at, attempts, created_at)
    values (${email}, ${codeHash}, ${expiresAt}, 0, now())
    on conflict (email)
    do update set code_hash = ${codeHash}, expires_at = ${expiresAt}, attempts = 0, created_at = now()
  `;
}

export type LoginCode = { codeHash: string; expiresAt: number; attempts: number };

export async function getLoginCode(email: string): Promise<LoginCode | null> {
  const sql = getSql();
  const rows = (await sql`
    select code_hash, expires_at, attempts from login_codes where email = ${email} limit 1
  `) as { code_hash: string; expires_at: string | number; attempts: number }[];
  if (rows.length === 0) return null;
  return {
    codeHash: rows[0].code_hash,
    expiresAt: Number(rows[0].expires_at),
    attempts: Number(rows[0].attempts),
  };
}

export async function bumpLoginAttempts(email: string): Promise<void> {
  const sql = getSql();
  await sql`update login_codes set attempts = attempts + 1 where email = ${email}`;
}

export async function clearLoginCode(email: string): Promise<void> {
  const sql = getSql();
  await sql`delete from login_codes where email = ${email}`;
}
