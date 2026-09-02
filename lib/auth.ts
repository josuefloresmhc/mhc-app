// Server-side access check used by the /app layout and the generation API
// routes (Node runtime). Reads the signed session cookie to learn WHO the
// visitor is, then asks the database whether that email currently has access.
// Nothing here trusts anything stored in the browser beyond the signed email.

import { cookies } from "next/headers";
import { SESSION_COOKIE } from "./access";
import { verifySessionToken } from "./session";
import { getAccessExpiry } from "./db";

export type AccessState = {
  email: string | null;
  active: boolean;
  expiresAt: number | null;
};

export async function getAccessState(): Promise<AccessState> {
  const secret = process.env.ACCESS_TOKEN_SECRET;
  if (!secret) {
    console.error("ACCESS_TOKEN_SECRET is not set — denying access.");
    return { email: null, active: false, expiresAt: null };
  }

  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const email = token ? await verifySessionToken(token, secret) : null;
  if (!email) return { email: null, active: false, expiresAt: null };

  let expiresAt: number | null = null;
  try {
    expiresAt = await getAccessExpiry(email);
  } catch (err) {
    console.error("Access lookup failed:", err);
    // Fail closed: if we can't verify access, we don't grant it.
    return { email, active: false, expiresAt: null };
  }

  const active = expiresAt !== null && Date.now() < expiresAt;
  return { email, active, expiresAt };
}
