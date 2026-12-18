import { NextResponse, type NextRequest } from "next/server";
import { DatabaseNotConfigured } from "@/lib/server/db";
import { attachSession, createOrder, validateOrder } from "@/lib/server/orders";
import { createCheckout, StripeNotConfigured } from "@/lib/server/stripe";

export const dynamic = "force-dynamic";

// POST /api/orders → Bestellung anlegen (unbezahlt) und zur Stripe-Zahlungsseite weiterleiten
export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "invalid" }, { status: 400 }); }
  if (typeof body.website === "string" && body.website !== "") return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (!process.env.STRIPE_SECRET_KEY) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const input = { lines: body.lines, date: body.date, time: body.time, name: body.name, phone: body.phone, email: body.email, note: body.note || undefined, lang: body.lang } as Record<string, unknown>;
  if (!validateOrder(input)) return NextResponse.json({ error: "invalid" }, { status: 400 });

  try {
    const result = await createOrder(input);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });
    const origin = process.env.SITE_URL ?? req.nextUrl.origin;
    const session = await createCheckout(result.order, origin);
    await attachSession(result.order.id, session.id);
    return NextResponse.json({ url: session.url });
  } catch (e) {
    if (e instanceof DatabaseNotConfigured || e instanceof StripeNotConfigured) return NextResponse.json({ error: "not_configured" }, { status: 503 });
    console.error(e);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
