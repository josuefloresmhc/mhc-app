import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Clears the session cookie and returns to the landing page. Access itself is
// untouched in the database — the customer can sign back in with their email
// anytime before their 7 days are up (and later, see their saved scripts).
export async function GET(req: Request) {
  const response = NextResponse.redirect(new URL("/?signed-out=1", req.url));
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
  return response;
}
