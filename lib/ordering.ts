// Regeln für Take-away – geteilt von Warenkorb (Browser) und Server.
import { addDays, CLOSED_WEEKDAYS, nowInZurich, weekday } from "./booking";
import { menu, type Dish } from "./menu";

export const PICKUP_LEAD_MINUTES = 30;
export const MAX_ORDERS_PER_SLOT = 8;
export const PICKUP_DAYS_AHEAD = 6;
export const MAX_QTY_PER_ITEM = 20;

/** Abholzeiten alle 15 Minuten: Mittag 11:30–13:45, Abend 17:30–21:30. */
export const PICKUP_SLOTS: string[] = (() => {
  const out: string[] = [];
  const add = (from: number, to: number) => { for (let m = from; m <= to; m += 15) out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`); };
  add(11 * 60 + 30, 13 * 60 + 45);
  add(17 * 60 + 30, 21 * 60 + 30);
  return out;
})();

const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

export function pickupDays(): string[] {
  const today = nowInZurich().date;
  const out: string[] = [];
  for (let i = 0; i <= PICKUP_DAYS_AHEAD + 2 && out.length < PICKUP_DAYS_AHEAD; i++) {
    const d = addDays(today, i);
    if (!CLOSED_WEEKDAYS.includes(weekday(d))) out.push(d);
  }
  return out;
}

export function isPickupSlotOpen(date: string, time: string): boolean {
  if (!PICKUP_SLOTS.includes(time) || CLOSED_WEEKDAYS.includes(weekday(date))) return false;
  const now = nowInZurich();
  if (date < now.date || date > addDays(now.date, PICKUP_DAYS_AHEAD + 2)) return false;
  if (date === now.date && toMin(time) < now.minutes + PICKUP_LEAD_MINUTES) return false;
  return true;
}

export const allDishes: Dish[] = menu.flatMap((c) => c.dishes);
export const dishById = (id: string) => allDishes.find((d) => d.id === id);

export type CartLine = { id: string; qty: number };
export const priceCents = (d: Dish) => Math.round(d.price * 100);
export const formatChf = (cents: number) => `CHF ${(cents / 100).toFixed(2)}`;

export function cartTotalCents(lines: CartLine[]): number {
  return lines.reduce((s, l) => { const d = dishById(l.id); return s + (d ? priceCents(d) * l.qty : 0); }, 0);
}
