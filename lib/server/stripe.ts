import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import type { Order } from "./orders";

// Stripe über die REST-API (ohne SDK). Im Testmodus fliesst kein echtes Geld.
const API = "https://api.stripe.com/v1";

export class StripeNotConfigured extends Error {}

function key() {
  const k = process.env.STRIPE_SECRET_KEY;
  if (!k) throw new StripeNotConfigured("STRIPE_SECRET_KEY fehlt");
  return k;
}

async function stripe(path: string, init?: { method?: string; form?: Record<string, string> }) {
  const res = await fetch(`${API}${path}`, {
    method: init?.method ?? "GET",
    headers: { Authorization: `Bearer ${key()}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: init?.form ? new URLSearchParams(init.form).toString() : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Stripe ${res.status}: ${data?.error?.message ?? "Fehler"}`);
  return data;
}

const STRIPE_LOCALE: Record<string, string> = { de: "de", en: "en", tr: "tr", rm: "de" };

/** Erstellt eine Stripe-Checkout-Seite. Die Zahlungsarten (Karte, TWINT) kommen aus dem Stripe-Dashboard. */
// Nur lokal zum Testen ohne Stripe: STRIPE_MOCK=1 simuliert eine erfolgreiche Zahlung.
const mock = () => process.env.STRIPE_MOCK === "1" && process.env.NODE_ENV !== "production";

export async function createCheckout(order: Order, origin: string): Promise<{ id: string; url: string }> {
  if (mock()) { const id = `cs_test_mock_${order.id}`; return { id, url: `${origin}/${order.lang}/bestellen/danke?session_id=${id}` }; }
  const form: Record<string, string> = {
    mode: "payment",
    locale: STRIPE_LOCALE[order.lang] ?? "auto",
    customer_email: order.email,
    client_reference_id: String(order.id),
    "metadata[order_id]": String(order.id),
    "metadata[code]": order.code,
    "payment_intent_data[description]": `Sofra Take-away ${order.code}`,
    success_url: `${origin}/${order.lang}/bestellen/danke?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/${order.lang}/bestellen?abgebrochen=1`,
    expires_at: String(Math.floor(Date.now() / 1000) + 30 * 60),
  };
  order.items.forEach((it, i) => {
    form[`line_items[${i}][quantity]`] = String(it.qty);
    form[`line_items[${i}][price_data][currency]`] = "chf";
    form[`line_items[${i}][price_data][unit_amount]`] = String(it.unit_cents);
    form[`line_items[${i}][price_data][product_data][name]`] = it.name;
  });
  const s = await stripe("/checkout/sessions", { method: "POST", form });
  return { id: s.id, url: s.url };
}

export async function retrieveSession(id: string): Promise<{ id: string; payment_status: string; status: string }> {
  if (mock()) return { id, payment_status: "paid", status: "complete" };
  return stripe(`/checkout/sessions/${encodeURIComponent(id)}`);
}

/** Prüft die Signatur eines Stripe-Webhooks (Header "Stripe-Signature"). */
export function verifyWebhook(payload: string, header: string | null, secret: string, toleranceSec = 300): boolean {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]).filter((p) => p.length === 2)) as Record<string, string>;
  const sigs = header.split(",").filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  const t = Number(parts.t);
  if (!t || Math.abs(Date.now() / 1000 - t) > toleranceSec) return false;
  const expected = createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex");
  return sigs.some((s) => s.length === expected.length && timingSafeEqual(Buffer.from(s), Buffer.from(expected)));
}
