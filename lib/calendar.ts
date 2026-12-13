// Kalender-Einträge (.ics) und Links – funktioniert im Browser und auf dem Server.
import { TIMEZONE } from "./booking";

export const SITTING_MINUTES = 120;
export const PLACE = "Sofra, Churer Altstadt, 7000 Chur";

/** Zürcher Ortszeit → UTC-Zeitstempel (berücksichtigt Sommer-/Winterzeit). */
export function zurichToUtc(date: string, time: string): Date {
  const guess = new Date(`${date}T${time}:00Z`);
  const offset = new Intl.DateTimeFormat("en-US", { timeZone: TIMEZONE, timeZoneName: "shortOffset" })
    .formatToParts(guess).find((p) => p.type === "timeZoneName")?.value ?? "GMT+1";
  const m = offset.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  const minutes = m ? (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0)) : 60;
  return new Date(guess.getTime() - minutes * 60_000);
}

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const escIcs = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

export type CalendarEvent = {
  uid: string; date: string; time: string; title: string; description: string; cancelled?: boolean;
};

/** Eine .ics-Datei. Mit cancelled=true entfernen Kalender den früher importierten Termin (gleiche UID). */
export function buildIcs(e: CalendarEvent): string {
  const start = zurichToUtc(e.date, e.time);
  const end = new Date(start.getTime() + SITTING_MINUTES * 60_000);
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Sofra//Reservierung//DE", "CALSCALE:GREGORIAN",
    `METHOD:${e.cancelled ? "CANCEL" : "PUBLISH"}`,
    "BEGIN:VEVENT",
    `UID:${e.uid}@sofra-bistro`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
    `SEQUENCE:${e.cancelled ? 1 : 0}`,
    `STATUS:${e.cancelled ? "CANCELLED" : "CONFIRMED"}`,
    `SUMMARY:${escIcs(e.title)}`, `DESCRIPTION:${escIcs(e.description)}`, `LOCATION:${escIcs(PLACE)}`,
    ...(e.cancelled ? [] : ["BEGIN:VALARM", "TRIGGER:-PT2H", "ACTION:DISPLAY", `DESCRIPTION:${escIcs(e.title)}`, "END:VALARM"]),
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}

/** Link, der Google Kalender mit vorausgefülltem Termin öffnet. */
export function googleCalendarUrl(e: CalendarEvent): string {
  const start = zurichToUtc(e.date, e.time);
  const end = new Date(start.getTime() + SITTING_MINUTES * 60_000);
  const p = new URLSearchParams({ action: "TEMPLATE", text: e.title, dates: `${stamp(start)}/${stamp(end)}`, details: e.description, location: PLACE });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

/** Telefonnummer für wa.me: nur Ziffern, mit Landesvorwahl (Schweiz, wenn sie mit 0 beginnt). */
export function waNumber(phone: string): string {
  let d = phone.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  else if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = "41" + d.slice(1);
  return d.replace(/\D/g, "");
}

export const waLink = (phone: string, text: string) => `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`;
