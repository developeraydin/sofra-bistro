import "server-only";
import { randomInt } from "crypto";
import { cartTotalCents, dishById, isPickupSlotOpen, MAX_ORDERS_PER_SLOT, MAX_QTY_PER_ITEM, PICKUP_SLOTS, priceCents, type CartLine } from "@/lib/ordering";
import { db } from "./db";

export type OrderItem = { id: string; name: string; qty: number; unit_cents: number };
export type Order = {
  id: number; code: string; items: OrderItem[]; total_cents: number; pickup_date: string; pickup_time: string;
  fulfillment: string; name: string; phone: string; email: string; note: string | null; lang: string;
  status: "pending_payment" | "paid" | "ready" | "picked_up" | "cancelled"; stripe_session_id: string | null; created_at: string;
};

const COLS = `id, code, items, total_cents, to_char(pickup_date, 'YYYY-MM-DD') AS pickup_date, pickup_time, fulfillment,
  name, phone, email, note, lang, status, stripe_session_id, to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at`;

const norm = (r: Record<string, unknown>) => ({ ...r, id: Number(r.id), items: typeof r.items === "string" ? JSON.parse(r.items) : r.items }) as unknown as Order;

// Abholcode ohne verwechselbare Zeichen (kein 0/O, 1/I).
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const makeCode = () => Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

export type NewOrder = { lines: CartLine[]; date: string; time: string; name: string; phone: string; email: string; note?: string; lang: string };
export type CreateOrderResult = { ok: true; order: Order } | { ok: false; error: "invalid" | "closed" | "full" | "empty" };

export function validateOrder(o: Partial<NewOrder>): o is NewOrder {
  return Array.isArray(o.lines) && o.lines.length <= 40
    && o.lines.every((l) => l && typeof l.id === "string" && dishById(l.id) && Number.isInteger(l.qty) && l.qty >= 1 && l.qty <= MAX_QTY_PER_ITEM)
    && typeof o.date === "string" && typeof o.time === "string" && PICKUP_SLOTS.includes(o.time)
    && typeof o.name === "string" && o.name.trim().length >= 2 && o.name.length <= 100
    && typeof o.phone === "string" && /^[+\d][\d\s/-]{6,24}$/.test(o.phone.trim())
    && typeof o.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(o.email.trim()) && o.email.length <= 200
    && (o.note === undefined || (typeof o.note === "string" && o.note.length <= 300))
    && typeof o.lang === "string";
}

export async function createOrder(o: NewOrder): Promise<CreateOrderResult> {
  // Gleiche Gerichte zusammenfassen; Preise kommen immer vom Server, nie vom Browser.
  const merged = new Map<string, number>();
  for (const l of o.lines) merged.set(l.id, Math.min(MAX_QTY_PER_ITEM, (merged.get(l.id) ?? 0) + l.qty));
  const lines = [...merged].map(([id, qty]) => ({ id, qty }));
  if (lines.length === 0) return { ok: false, error: "empty" };
  if (!isPickupSlotOpen(o.date, o.time)) return { ok: false, error: "closed" };
  const items: OrderItem[] = lines.map((l) => { const d = dishById(l.id)!; return { id: d.id, name: d.name, qty: l.qty, unit_cents: priceCents(d) }; });
  const total = cartTotalCents(lines);
  const q = await db();
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const rows = await q(
        `INSERT INTO orders (code, items, total_cents, pickup_date, pickup_time, name, phone, email, note, lang)
         SELECT $1::text, $2::jsonb, $3::int, $4::date, $5::text, $6::text, $7::text, $8::text, $9::text, $10::text
         WHERE (SELECT COUNT(*) FROM orders WHERE pickup_date = $4::date AND pickup_time = $5::text
                AND (status IN ('paid','ready','picked_up') OR (status = 'pending_payment' AND created_at > now() - interval '30 minutes'))) < $11::int
         RETURNING ${COLS}`,
        [makeCode(), JSON.stringify(items), total, o.date, o.time, o.name.trim(), o.phone.trim(), o.email.trim().toLowerCase(), o.note?.trim() || null, o.lang, MAX_ORDERS_PER_SLOT]);
      if (rows.length === 0) return { ok: false, error: "full" };
      return { ok: true, order: norm(rows[0]) };
    } catch (e) {
      if (String(e).includes("orders_code_key") || String(e).includes("unique")) continue; // Code schon vergeben: neu würfeln
      throw e;
    }
  }
  throw new Error("Kein freier Abholcode");
}

export async function attachSession(id: number, sessionId: string) {
  const q = await db();
  await q(`UPDATE orders SET stripe_session_id = $2 WHERE id = $1`, [id, sessionId]);
}

/** Markiert eine Bestellung als bezahlt. `changed` nur beim ersten Mal – so gehen E-Mails nicht doppelt raus. */
export async function markPaidBySession(sessionId: string): Promise<{ order: Order | null; changed: boolean }> {
  const q = await db();
  const rows = await q(`UPDATE orders SET status = 'paid', paid_at = now() WHERE stripe_session_id = $1 AND status = 'pending_payment' RETURNING ${COLS}`, [sessionId]);
  if (rows.length) return { order: norm(rows[0]), changed: true };
  const found = await q(`SELECT ${COLS} FROM orders WHERE stripe_session_id = $1`, [sessionId]);
  return { order: found[0] ? norm(found[0]) : null, changed: false };
}

export async function findOrderBySession(sessionId: string): Promise<Order | null> {
  const q = await db();
  const rows = await q(`SELECT ${COLS} FROM orders WHERE stripe_session_id = $1`, [sessionId]);
  return rows[0] ? norm(rows[0]) : null;
}

export async function listOrders(from: string, to: string): Promise<Order[]> {
  const q = await db();
  return (await q(`SELECT ${COLS} FROM orders WHERE pickup_date BETWEEN $1::date AND $2::date AND status <> 'pending_payment'
                   ORDER BY pickup_date, pickup_time, created_at`, [from, to])).map(norm);
}

export async function setOrderStatus(id: number, status: "ready" | "picked_up" | "paid"): Promise<{ order: Order | null; changed: boolean }> {
  const q = await db();
  const rows = await q(`UPDATE orders SET status = $2 WHERE id = $1 AND status <> $2 AND status <> 'pending_payment' RETURNING ${COLS}`, [id, status]);
  return { order: rows[0] ? norm(rows[0]) : null, changed: rows.length > 0 };
}

/** Wie viele Bestellungen pro Abholzeit schon belegt sind. */
export async function pickupLoad(date: string): Promise<Map<string, number>> {
  const q = await db();
  const rows = await q(`SELECT pickup_time, COUNT(*)::int AS n FROM orders WHERE pickup_date = $1::date
                        AND (status IN ('paid','ready','picked_up') OR (status = 'pending_payment' AND created_at > now() - interval '30 minutes'))
                        GROUP BY pickup_time`, [date]);
  return new Map(rows.map((r) => [String(r.pickup_time), Number(r.n)]));
}
