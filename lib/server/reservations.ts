import "server-only";
import { randomBytes } from "crypto";
import { CAPACITY_PER_SLOT, MAX_GUESTS_ONLINE, SLOTS, isSlotOpen } from "@/lib/booking";
import { db } from "./db";

export type SlotInfo = { time: string; free: number; available: boolean };

export async function availability(date: string, guests = 1): Promise<SlotInfo[]> {
  const q = await db();
  const rows = await q(
    `SELECT time, COALESCE(SUM(guests), 0)::int AS booked FROM reservations
     WHERE date = $1 AND status = 'confirmed' GROUP BY time`, [date]);
  const booked = new Map(rows.map((r) => [String(r.time), Number(r.booked)]));
  return SLOTS.map((time) => {
    const free = Math.max(0, CAPACITY_PER_SLOT - (booked.get(time) ?? 0));
    return { time, free, available: isSlotOpen(date, time) && free >= guests };
  });
}

export type NewReservation = {
  date: string; time: string; guests: number; name: string; phone: string; email: string; note?: string; lang: string;
};

export type CreateResult =
  | { ok: true; id: number; cancelToken: string }
  | { ok: false; error: "invalid" | "closed" | "full" };

const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 200;

export function validate(r: Partial<NewReservation>): r is NewReservation {
  return typeof r.date === "string" && typeof r.time === "string"
    && Number.isInteger(r.guests) && r.guests! >= 1 && r.guests! <= MAX_GUESTS_ONLINE
    && typeof r.name === "string" && r.name.trim().length >= 2 && r.name.length <= 100
    && typeof r.phone === "string" && /^[+\d][\d\s/-]{6,24}$/.test(r.phone.trim())
    && typeof r.email === "string" && emailOk(r.email.trim())
    && (r.note === undefined || (typeof r.note === "string" && r.note.length <= 300))
    && typeof r.lang === "string";
}

export async function createReservation(r: NewReservation): Promise<CreateResult> {
  if (!isSlotOpen(r.date, r.time)) return { ok: false, error: "closed" };
  const q = await db();
  const token = randomBytes(18).toString("base64url");
  // Ein einziger Befehl: nur einfügen, wenn die Kapazität danach nicht überschritten ist.
  const rows = await q(
    `INSERT INTO reservations (date, time, guests, name, phone, email, note, lang, cancel_token)
     SELECT $1::date, $2::text, $3::int, $4::text, $5::text, $6::text, $7::text, $8::text, $9::text
     WHERE (SELECT COALESCE(SUM(guests), 0) FROM reservations
            WHERE date = $1::date AND time = $2::text AND status = 'confirmed') + $3::int <= $10::int
     RETURNING id`,
    [r.date, r.time, r.guests, r.name.trim(), r.phone.trim(), r.email.trim().toLowerCase(), r.note?.trim() || null, r.lang, token, CAPACITY_PER_SLOT],
  );
  if (rows.length === 0) return { ok: false, error: "full" };
  if (process.env.NODE_ENV !== "production") console.log(`[dev] Stornolink: /${r.lang}/reservieren/storno?token=${token}`);
  return { ok: true, id: Number(rows[0].id), cancelToken: token };
}

export type Reservation = NewReservation & { id: number; status: string; cancel_token: string };

export async function findByToken(token: string): Promise<Reservation | null> {
  const q = await db();
  const rows = await q(`SELECT id, to_char(date, 'YYYY-MM-DD') AS date, time, guests, name, phone, email, note, lang, status, cancel_token
                        FROM reservations WHERE cancel_token = $1`, [token]);
  return (rows[0] as unknown as Reservation) ?? null;
}

/** Storniert; `changed` ist nur dann true, wenn die Reservierung bis eben noch bestätigt war. */
export async function cancelByToken(token: string): Promise<{ reservation: Reservation | null; changed: boolean }> {
  const q = await db();
  const rows = await q(`UPDATE reservations SET status = 'cancelled' WHERE cancel_token = $1 AND status = 'confirmed' RETURNING id`, [token]);
  return { reservation: await findByToken(token), changed: rows.length > 0 };
}

export async function dueReminders(date: string): Promise<Reservation[]> {
  const q = await db();
  return (await q(`SELECT id, to_char(date, 'YYYY-MM-DD') AS date, time, guests, name, phone, email, note, lang, status, cancel_token
                   FROM reservations WHERE date = $1 AND status = 'confirmed' AND reminder_sent = FALSE`, [date])) as unknown as Reservation[];
}

export async function markReminded(id: number) {
  const q = await db();
  await q(`UPDATE reservations SET reminder_sent = TRUE WHERE id = $1`, [id]);
}

export type ListedReservation = Reservation & { created_at: string };

/** Alle Reservierungen (auch stornierte) in einem Datumsbereich, nach Tag und Uhrzeit sortiert. */
export async function listReservations(from: string, to: string): Promise<ListedReservation[]> {
  const q = await db();
  return (await q(
    `SELECT id, to_char(date, 'YYYY-MM-DD') AS date, time, guests, name, phone, email, note, lang, status, cancel_token,
            to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
     FROM reservations WHERE date BETWEEN $1::date AND $2::date
     ORDER BY date, time, created_at`, [from, to])) as unknown as ListedReservation[];
}
