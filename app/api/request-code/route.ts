import { NextResponse } from "next/server";
import { Resend } from "resend";
import { LOGIN_CODE_TTL_MS, isLikelyEmail, normalizeEmail } from "@/lib/access";
import { saveLoginCode } from "@/lib/db";
import { sha256Hex } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Sends a 6-digit login code to any email the visitor enters. We deliberately
// respond the same way whether or not that email has ever paid, so this can't
// be used to probe who is a customer. Access is only decided later, at
// verify-code time, by the database.
export async function POST(req: Request) {
  const accessSecret = process.env.ACCESS_TOKEN_SECRET;
  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "onboarding@resend.dev";

  if (!accessSecret || !resendKey) {
    return NextResponse.json(
      { error: "Sign-in is not configured yet. Please try again later." },
      { status: 500 },
    );
  }

  let email: string;
  try {
    const body = (await req.json()) as { email?: string };
    email = normalizeEmail(body.email ?? "");
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!isLikelyEmail(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  // 6-digit code, stored only as a hash (peppered with the app secret).
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const codeHash = await sha256Hex(`${email}:${code}:${accessSecret}`);

  try {
    await saveLoginCode(email, codeHash, Date.now() + LOGIN_CODE_TTL_MS);

    const resend = new Resend(resendKey);
    await resend.emails.send({
      from,
      to: email,
      subject: "Your Midnight Hour access code",
      text:
        `Your 6-digit access code is ${code}\n\n` +
        `It expires in 10 minutes. If you didn't request this, you can ignore this email.`,
    });
  } catch (err) {
    console.error("Failed to send login code:", err);
    return NextResponse.json(
      { error: "Could not send the code. Please try again." },
      { status: 500 },
    );
  }

  // Always the same success response, regardless of payment status.
  return NextResponse.json({ ok: true });
}
