import { NextResponse } from "next/server";
import {
  MAX_CODE_ATTEMPTS,
  SESSION_COOKIE,
  isLikelyEmail,
  normalizeEmail,
} from "@/lib/access";
import {
  bumpLoginAttempts,
  clearLoginCode,
  getAccessExpiry,
  getLoginCode,
} from "@/lib/db";
import { createSessionToken, sha256Hex } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Verifies a 6-digit code and, if correct, signs the visitor in by setting the
// signed email session cookie. Whether they actually have ACCESS is a separate
// database question returned as `hasAccess` so the UI can route them to the tool
// or to the buy page.
export async function POST(req: Request) {
  const accessSecret = process.env.ACCESS_TOKEN_SECRET;
  if (!accessSecret) {
    return NextResponse.json({ error: "Server misconfigured." }, { status: 500 });
  }

  let email: string;
  let code: string;
  try {
    const body = (await req.json()) as { email?: string; code?: string };
    email = normalizeEmail(body.email ?? "");
    code = (body.code ?? "").trim();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!isLikelyEmail(email) || !/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: "Enter your email and the 6-digit code." }, { status: 400 });
  }

  const record = await getLoginCode(email);
  if (!record) {
    return NextResponse.json(
      { error: "No code found. Request a new one." },
      { status: 400 },
    );
  }
  if (Date.now() >= record.expiresAt) {
    await clearLoginCode(email);
    return NextResponse.json({ error: "That code expired. Request a new one." }, { status: 400 });
  }
  if (record.attempts >= MAX_CODE_ATTEMPTS) {
    await clearLoginCode(email);
    return NextResponse.json(
      { error: "Too many attempts. Request a new code." },
      { status: 429 },
    );
  }

  const codeHash = await sha256Hex(`${email}:${code}:${accessSecret}`);
  if (codeHash !== record.codeHash) {
    await bumpLoginAttempts(email);
    return NextResponse.json({ error: "That code is not correct." }, { status: 400 });
  }

  // Correct code: consume it and sign the visitor in.
  await clearLoginCode(email);
  const expiresAt = await getAccessExpiry(email);
  const hasAccess = expiresAt !== null && Date.now() < expiresAt;

  const token = await createSessionToken(email, accessSecret);
  const response = NextResponse.json({ ok: true, hasAccess });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 24 * 60 * 60, // 60 days
  });
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
  return response;
}
