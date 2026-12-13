import "server-only";
import { buildIcs, googleCalendarUrl, waLink, type CalendarEvent } from "@/lib/calendar";
import type { Reservation } from "./reservations";

// E-Mails über Resend (https://resend.com). Ohne RESEND_API_KEY wird nichts versendet, nur protokolliert.
const SITE = process.env.SITE_URL ?? "https://sofra-bistro.vercel.app";
const FROM = process.env.MAIL_FROM ?? "Sofra <onboarding@resend.dev>";

type Lang = "de" | "en" | "tr";
const L = (lang: string): Lang => (lang === "en" || lang === "tr" ? lang : "de");

const text = {
  de: {
    confirmSubject: "Ihre Reservierung bei Sofra ist bestätigt",
    reminderSubject: "Bis morgen bei Sofra",
    hello: (n: string) => `Grüezi ${n}`,
    confirm: "vielen Dank für Ihre Reservierung. Wir freuen uns auf Sie!",
    reminder: "wir freuen uns, Sie morgen bei uns zu begrüssen.",
    persons: (g: number) => `${g} ${g === 1 ? "Person" : "Personen"}`,
    cancel: "Reservierung stornieren",
    cancelHint: "Können Sie nicht kommen? Bitte stornieren Sie über diesen Link, damit wir den Tisch weitergeben können:",
    bye: "Herzliche Grüsse, Ihr Sofra-Team",
    cancelSubject: "Ihre Reservierung bei Sofra wurde storniert",
    cancelled: "ihre Reservierung ist storniert. Schade – vielleicht ein anderes Mal!",
    rebook: "Neu reservieren",
    calTitle: (g: number) => `Tisch bei Sofra (${g} ${g === 1 ? "Person" : "Personen"})`,
    calHint: "Den Termin finden Sie im Anhang – antippen, um ihn in Ihren Kalender einzutragen.",
    addGoogle: "In Google Kalender eintragen",
    wa: (n: string, sum: string, cancelled: boolean) => cancelled
      ? `Grüezi ${n}, hier ist Sofra. Ihre Reservierung (${sum}) ist storniert. Wir hoffen, Sie bald zu sehen!`
      : `Grüezi ${n}, hier ist Sofra. Ihre Reservierung (${sum}) ist bestätigt. Wir freuen uns auf Sie!`,
  },
  en: {
    confirmSubject: "Your table at Sofra is confirmed",
    reminderSubject: "See you tomorrow at Sofra",
    hello: (n: string) => `Hello ${n}`,
    confirm: "thank you for your booking. We look forward to seeing you!",
    reminder: "we look forward to welcoming you tomorrow.",
    persons: (g: number) => `${g} ${g === 1 ? "guest" : "guests"}`,
    cancel: "Cancel booking",
    cancelHint: "Can't make it? Please cancel using this link so we can give the table to someone else:",
    bye: "Warm regards, the Sofra team",
    cancelSubject: "Your Sofra booking has been cancelled",
    cancelled: "your booking has been cancelled. Maybe next time!",
    rebook: "Book again",
    calTitle: (g: number) => `Table at Sofra (${g} ${g === 1 ? "guest" : "guests"})`,
    calHint: "The appointment is attached – tap it to add it to your calendar.",
    addGoogle: "Add to Google Calendar",
    wa: (n: string, sum: string, cancelled: boolean) => cancelled
      ? `Hello ${n}, this is Sofra. Your booking (${sum}) has been cancelled. We hope to see you soon!`
      : `Hello ${n}, this is Sofra. Your booking (${sum}) is confirmed. We look forward to seeing you!`,
  },
  tr: {
    confirmSubject: "Sofra rezervasyonunuz onaylandı",
    reminderSubject: "Yarın Sofra'da görüşmek üzere",
    hello: (n: string) => `Merhaba ${n}`,
    confirm: "rezervasyonunuz için teşekkür ederiz. Sizi bekliyoruz!",
    reminder: "yarın sizi ağırlamayı sabırsızlıkla bekliyoruz.",
    persons: (g: number) => `${g} kişi`,
    cancel: "Rezervasyonu iptal et",
    cancelHint: "Gelemeyecek misiniz? Masayı başkasına verebilmemiz için lütfen bu bağlantıdan iptal edin:",
    bye: "Sevgiyle, Sofra ekibi",
    cancelSubject: "Sofra rezervasyonunuz iptal edildi",
    cancelled: "rezervasyonunuz iptal edildi. Belki bir dahaki sefere!",
    rebook: "Yeniden rezervasyon yap",
    calTitle: (g: number) => `Sofra'da masa (${g} kişi)`,
    calHint: "Randevu ekte – takviminize eklemek için dokunun.",
    addGoogle: "Google Takvim'e ekle",
    wa: (n: string, sum: string, cancelled: boolean) => cancelled
      ? `Merhaba ${n}, ben Sofra'dan yazıyorum. Rezervasyonunuz (${sum}) iptal edildi. Sizi yakında görmeyi umuyoruz!`
      : `Merhaba ${n}, ben Sofra'dan yazıyorum. Rezervasyonunuz (${sum}) onaylandı. Sizi bekliyoruz!`,
  },
};

export function formatDate(date: string, lang: string) {
  const locale = { de: "de-CH", en: "en-GB", tr: "tr-TR" }[L(lang)];
  return new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })
    .format(new Date(date + "T12:00:00Z"));
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Kind = "confirm" | "reminder" | "cancel";
type Attachment = { filename: string; content: string };

const ics = (e: CalendarEvent): Attachment => ({ filename: "sofra.ics", content: Buffer.from(buildIcs(e)).toString("base64") });
const btn = (href: string, label: string, bg = "#d9a441", fg = "#1e1612") =>
  `<a href="${href}" style="display:inline-block;background:${bg};color:${fg};text-decoration:none;font-weight:bold;padding:12px 18px;border-radius:8px;margin:4px 8px 4px 0">${label}</a>`;

function guestEvent(r: Reservation, cancelled = false): CalendarEvent {
  const t = text[L(r.lang)];
  return {
    uid: `g${r.id}`, date: r.date, time: r.time, title: t.calTitle(r.guests), cancelled,
    description: `${t.cancelHint}\n${SITE}/${r.lang}/reservieren/storno?token=${r.cancel_token}`,
  };
}

function render(r: Reservation, kind: Kind) {
  const t = text[L(r.lang)];
  const cancelUrl = `${SITE}/${r.lang}/reservieren/storno?token=${r.cancel_token}`;
  const summary = `${formatDate(r.date, r.lang)} · ${r.time} · ${t.persons(r.guests)}`;
  const intro = kind === "confirm" ? t.confirm : kind === "reminder" ? t.reminder : t.cancelled;
  const calendar = kind === "confirm"
    ? `<p style="font-size:14px;line-height:1.6;color:#cdb9a3">${t.calHint}</p><p>${btn(googleCalendarUrl(guestEvent(r)), t.addGoogle)}</p>`
    : "";
  const action = kind === "cancel"
    ? `<p><a href="${SITE}/${r.lang}/reservieren" style="color:#d9a441">${t.rebook}</a></p>`
    : `<p style="font-size:14px;line-height:1.6;color:#cdb9a3">${t.cancelHint}</p><p><a href="${cancelUrl}" style="color:#d9a441">${t.cancel}</a></p>`;
  const html = `<!doctype html><html><body style="margin:0;background:#1e1612;font-family:Arial,sans-serif;color:#f3e6d3">
  <div style="max-width:520px;margin:0 auto;padding:32px 24px">
    <div style="font-family:Georgia,serif;font-size:30px;font-weight:bold">Sofra</div>
    <div style="height:6px;background:#8e1f1b;border-top:3px solid #d9a441;margin:12px 0 24px"></div>
    <p style="font-size:16px;line-height:1.6">${esc(t.hello(r.name))}, ${intro}</p>
    <div style="background:#2a1f19;border-radius:12px;padding:18px;font-size:18px;margin:20px 0;${kind === "cancel" ? "text-decoration:line-through;" : ""}">${esc(summary)}</div>
    ${calendar}
    ${action}
    <p style="font-size:14px;color:#cdb9a3;margin-top:28px">${t.bye}</p>
  </div></body></html>`;
  const plain = `${t.hello(r.name)}, ${intro}\n\n${summary}\n\n${kind === "cancel" ? `${t.rebook}: ${SITE}/${r.lang}/reservieren` : `${t.cancelHint}\n${cancelUrl}`}\n\n${t.bye}`;
  const subject = kind === "confirm" ? t.confirmSubject : kind === "reminder" ? t.reminderSubject : t.cancelSubject;
  const attachments = kind === "reminder" ? [] : [ics(guestEvent(r, kind === "cancel"))];
  return { subject, html, plain, attachments };
}

async function send(to: string, subject: string, html: string, plain: string, attachments: Attachment[] = []): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[mail] RESEND_API_KEY fehlt – nicht gesendet: ${subject} an ${to}${attachments.length ? " (mit Kalender-Anhang)" : ""}`);
    return false;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], subject, html, text: plain, ...(attachments.length ? { attachments } : {}) }),
  });
  if (!res.ok) console.error(`[mail] Resend-Fehler ${res.status}: ${await res.text()}`);
  return res.ok;
}

export async function sendReservationMail(r: Reservation, kind: Kind): Promise<boolean> {
  const { subject, html, plain, attachments } = render(r, kind);
  return send(r.email, subject, html, plain, attachments);
}

/**
 * Nachricht ans Restaurant (RESTAURANT_EMAIL): alle Angaben, Kalender-Anhang
 * und ein Knopf, der WhatsApp mit einer fertigen Nachricht an den Gast öffnet.
 */
export async function notifyRestaurant(r: Reservation, event: "new" | "cancelled"): Promise<void> {
  const to = process.env.RESTAURANT_EMAIL;
  if (!to) return;
  const cancelled = event === "cancelled";
  const what = cancelled ? "Storniert" : "Neue Reservierung";
  const g = text[L(r.lang)];
  const guestSummary = `${formatDate(r.date, r.lang)}, ${r.time}, ${g.persons(r.guests)}`;
  const wa = waLink(r.phone, g.wa(r.name, guestSummary, cancelled));
  const langName = { de: "Deutsch", en: "Englisch", tr: "Türkisch", rm: "Rätoromanisch" }[r.lang] ?? r.lang;
  const calEvent: CalendarEvent = {
    uid: `r${r.id}`, date: r.date, time: r.time, cancelled,
    title: `Reservierung: ${r.name} (${r.guests} P.)`,
    description: `Tel: ${r.phone}\nE-Mail: ${r.email}${r.note ? `\nNotiz: ${r.note}` : ""}\nSprache: ${langName}`,
  };
  const rows = [
    ["Datum", `${formatDate(r.date, "de")}, ${r.time} Uhr`], ["Personen", String(r.guests)], ["Name", r.name],
    ["Telefon", r.phone], ["E-Mail", r.email], ["Sprache", langName], ...(r.note ? [["Notiz", r.note]] : []),
  ].map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#777">${k}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`).join("");
  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#222;padding:16px">
    <h2 style="margin:0 0 12px;color:${cancelled ? "#8e1f1b" : "#1e1612"}">${what}</h2>
    <table style="font-size:15px;${cancelled ? "text-decoration:line-through;" : ""}">${rows}</table>
    <p style="margin-top:18px">
      ${btn(wa, cancelled ? "WhatsApp: Storno an Gast senden" : "WhatsApp: Bestätigung an Gast senden", "#25D366", "#fff")}
      ${cancelled ? "" : btn(googleCalendarUrl(calEvent), "In Google Kalender eintragen", "#1e1612", "#fff")}
    </p>
    <p style="font-size:13px;color:#777">Der Kalender-Termin ist angehängt${cancelled ? " (entfernt den Termin, wenn er schon eingetragen ist)" : ""}. Der WhatsApp-Knopf öffnet eine fertige Nachricht in der Sprache des Gastes – nur noch senden.</p>
  </body></html>`;
  const plain = `${what}\n${formatDate(r.date, "de")} ${r.time} · ${r.guests} P. · ${r.name} · ${r.phone} · ${r.email}${r.note ? " · " + r.note : ""}\nWhatsApp: ${wa}`;
  await send(to, `${what}: ${r.date} ${r.time}, ${r.guests} P. – ${r.name}`, html, plain, [ics(calEvent)]);
}
