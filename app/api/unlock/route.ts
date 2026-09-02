import Stripe from "stripe";
import { NextResponse } from "next/server";
import { ACCESS_WINDOW_MS, SESSION_COOKIE, normalizeEmail } from "@/lib/access";
import { grantAccess } from "@/lib/db";
import { createSessionToken } from "@/lib/session";

// Run on the Node.js runtime (Stripe SDK + DB driver).
export const runtime = "nodejs";
// This sets a per-person cookie and writes to the DB — never cache it.
export const dynamic = "force-dynamic";

// Stripe redirects the browser here after a successful checkout. This is the
// fast path that gives the just-paid device immediate access: we confirm the
// payment, record the grant against the customer's EMAIL in the database
// (purchase time + 7 days), and set a signed session cookie identifying them.
// The Stripe webhook (/api/webhook) is the authoritative backstop in case the
// customer closes this tab before the redirect lands.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const sessionId = url.searchParams.get("session_id");

  const secretKey = process.env.STRIPE_SECRET_KEY;
  const accessSecret = process.env.ACCESS_TOKEN_SECRET;

  if (!sessionId || !secretKey || !accessSecret) {
    return NextResponse.redirect(new URL("/?checkout=error", req.url));
  }

  try {
    const stripe = new Stripe(secretKey);
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return NextResponse.redirect(new URL("/?checkout=unpaid", req.url));
    }

    const rawEmail = session.customer_details?.email ?? session.customer_email;
    if (!rawEmail) {
      // No email means we can't tie access to a customer — treat as an error
      // rather than granting device-only access.
      return NextResponse.redirect(new URL("/?checkout=error", req.url));
    }
    const email = normalizeEmail(rawEmail);

    const expiresAt = Date.now() + ACCESS_WINDOW_MS;
    await grantAccess(email, expiresAt);

    const token = await createSessionToken(email, accessSecret);
    const response = NextResponse.redirect(new URL("/app", req.url));
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      // Cookie lifetime is just "who is this"; access is governed by the DB.
      maxAge: 60 * 24 * 60 * 60, // 60 days
    });
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
    return response;
  } catch (err) {
    console.error(err);
    return NextResponse.redirect(new URL("/?checkout=error", req.url));
  }
}
