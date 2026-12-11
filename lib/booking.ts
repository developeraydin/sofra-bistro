// Reservierungsregeln – an einem Ort, damit Formular und Server dieselben Regeln nutzen.
// Vereinfachtes Modell für das Lernprojekt: pro Startzeit dürfen höchstens CAPACITY Gäste ankommen.

export const TIMEZONE = "Europe/Zurich";
export const CAPACITY_PER_SLOT = 16;
export const MAX_GUESTS_ONLINE = 7;
export const DAYS_AHEAD = 30;
export const MIN_LEAD_MINUTES = 60;
export const CLOSED_WEEKDAYS = [1]; // 0 = Sonntag, 1 = Montag
export const SLOTS = [
  "11:30", "12:00", "12:30", "13:00", "13:30",
  "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00",
];

export const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T00:00:00Z"));

/** Heutiges Datum und aktuelle Minute in Zürich. */
export function nowInZurich(): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  return { date: `${get("year")}-${get("month")}-${get("day")}`, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

export function addDays(date: string, days: number): string {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const weekday = (date: string) => new Date(date + "T12:00:00Z").getUTCDay();
export const isClosed = (date: string) => CLOSED_WEEKDAYS.includes(weekday(date));
const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

/** Die nächsten buchbaren Tage (ohne Ruhetage). */
export function bookableDays(count = 14): string[] {
  const { date } = nowInZurich();
  const out: string[] = [];
  for (let i = 0; i <= DAYS_AHEAD && out.length < count; i++) {
    const d = addDays(date, i);
    if (!isClosed(d)) out.push(d);
  }
  return out;
}

/** Ist diese Startzeit an diesem Tag grundsätzlich buchbar (ohne Kapazität)? */
export function isSlotOpen(date: string, time: string): boolean {
  if (!isDate(date) || !SLOTS.includes(time) || isClosed(date)) return false;
  const now = nowInZurich();
  if (date < now.date || date > addDays(now.date, DAYS_AHEAD)) return false;
  if (date === now.date && toMinutes(time) < now.minutes + MIN_LEAD_MINUTES) return false;
  return true;
}
