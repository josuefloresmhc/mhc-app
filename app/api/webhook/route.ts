import Stripe from "stripe";
import { NextResponse } from "next/server";
import { ACCESS_WINDOW_MS, normalizeEmail } from "@/lib/access";
import { grantAccess } from "@/lib/db";

// Run on the Node.js runtime (Stripe SDK + DB driver).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Authoritative source of truth for granting access. Stripe calls this after a
// successful payment regardless of whether the customer's browser followed the
// redirect, so the access record is always created even if they close the tab.
// The event signature is verified against STRIPE_WEBHOOK_SECRET.
export async function POST(req: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secretKey || !webhookSecret) {
    console.error("Stripe webhook is missing STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET.");
    return NextResponse.json({ error: "Server misconfigured." }, { status: 500 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature." }, { status: 400 });
  }

  const stripe = new Stripe(secretKey);
  const payload = await req.text();

  let event: Stripe.Event;
  try {
    // Async variant uses Web Crypto and works without Node's sync crypto.
    event = await stripe.webhooks.constructEventAsync(payload, signature, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status === "paid") {
      const rawEmail = session.customer_details?.email ?? session.customer_email;
      if (rawEmail) {
        try {
          await grantAccess(normalizeEmail(rawEmail), Date.now() + ACCESS_WINDOW_MS);
        } catch (err) {
          // Return 500 so Stripe retries the delivery rather than dropping it.
          console.error("Failed to grant access from webhook:", err);
          return NextResponse.json({ error: "Failed to record access." }, { status: 500 });
        }
      } else {
        console.error("checkout.session.completed had no customer email.");
      }
    }
  }

  return NextResponse.json({ received: true });
}
