import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/access";
import { verifySessionToken } from "@/lib/session";

// Fast, edge-safe pre-filter: is this visitor a signed-in customer at all?
// It verifies the signed EMAIL session cookie's signature only — it does NOT
// decide access on its own. The authoritative "is access still valid" check is
// a database lookup done server-side in the /app layout and in each generation
// route (see lib/auth.ts), so access is correct across devices and expires
// exactly when the stored timestamp passes. Keeping the DB lookup out of Edge
// middleware avoids bundling the DB driver into the edge runtime.
export const config = {
  matcher: [
    "/app",
    "/app/:path*",
    "/api/generate",
    "/api/generate-scripts",
    "/api/parse-intake",
  ],
};

// Every response this middleware produces must be uncacheable, so one person's
// redirect or pass-through can never be cached and served to someone else.
function withNoStore(response: NextResponse): NextResponse {
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
  return response;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isApi = pathname.startsWith("/api/");

  const secret = process.env.ACCESS_TOKEN_SECRET;
  if (!secret) {
    console.error("ACCESS_TOKEN_SECRET is not set — denying access.");
    return withNoStore(
      isApi
        ? NextResponse.json({ error: "Server misconfigured." }, { status: 500 })
        : NextResponse.redirect(new URL("/", req.url)),
    );
  }

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const email = token ? await verifySessionToken(token, secret) : null;

  if (!email) {
    return withNoStore(
      isApi
        ? NextResponse.json(
            { error: "Please sign in with the email you paid with to continue." },
            { status: 401 },
          )
        : NextResponse.redirect(new URL("/?login=required", req.url)),
    );
  }

  // Signed-in: let it through. The DB access check runs in the route/layout.
  return withNoStore(NextResponse.next());
}
