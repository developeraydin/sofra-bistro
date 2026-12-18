import { NextResponse, type NextRequest } from "next/server";
import { finalizePaid } from "@/lib/server/checkout";
import { verifyWebhook } from "@/lib/server/stripe";

export const dynamic = "force-dynamic";

// Optional: Stripe meldet bezahlte Bestellungen auch dann, wenn der Gast die Danke-Seite nie erreicht.
export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const payload = await req.text();
  if (!verifyWebhook(payload, req.headers.get("stripe-signature"), secret)) return NextResponse.json({ error: "bad_signature" }, { status: 400 });
  const event = JSON.parse(payload);
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    await finalizePaid(event.data.object.id);
  }
  return NextResponse.json({ received: true });
}
