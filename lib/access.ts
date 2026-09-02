// Shared constants and helpers for the email-based access system.

/** How long a single $7 purchase grants access. */
export const ACCESS_WINDOW_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

/** Cookie that identifies the signed-in customer (carries their email, signed). */
export const SESSION_COOKIE = "mhc_session";

/** How long a login code is valid before it must be re-requested. */
export const LOGIN_CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes

/** Max wrong-code guesses before a new code must be requested. */
export const MAX_CODE_ATTEMPTS = 5;

/** Normalize an email so lookups are case/whitespace-insensitive. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Lightweight email sanity check (real validation is Stripe/inbox delivery). */
export function isLikelyEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
