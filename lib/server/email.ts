import "server-only";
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
  },
};

export function formatDate(date: string, lang: string) {
  const locale = { de: "de-CH", en: "en-GB", tr: "tr-TR" }[L(lang)];
  return new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })
    .format(new Date(date + "T12:00:00Z"));
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function render(r: Reservation, kind: "confirm" | "reminder") {
  const t = text[L(r.lang)];
  const cancelUrl = `${SITE}/${r.lang}/reservieren/storno?token=${r.cancel_token}`;
  const summary = `${formatDate(r.date, r.lang)} · ${r.time} · ${t.persons(r.guests)}`;
  const html = `<!doctype html><html><body style="margin:0;background:#1e1612;font-family:Arial,sans-serif;color:#f3e6d3">
  <div style="max-width:520px;margin:0 auto;padding:32px 24px">
    <div style="font-family:Georgia,serif;font-size:30px;font-weight:bold">Sofra</div>
    <div style="height:6px;background:#8e1f1b;border-top:3px solid #d9a441;margin:12px 0 24px"></div>
    <p style="font-size:16px;line-height:1.6">${esc(t.hello(r.name))}, ${kind === "confirm" ? t.confirm : t.reminder}</p>
    <div style="background:#2a1f19;border-radius:12px;padding:18px;font-size:18px;margin:20px 0">${esc(summary)}</div>
    <p style="font-size:14px;line-height:1.6;color:#cdb9a3">${t.cancelHint}</p>
    <p><a href="${cancelUrl}" style="color:#d9a441">${t.cancel}</a></p>
    <p style="font-size:14px;color:#cdb9a3;margin-top:28px">${t.bye}</p>
  </div></body></html>`;
  const plain = `${t.hello(r.name)}, ${kind === "confirm" ? t.confirm : t.reminder}\n\n${summary}\n\n${t.cancelHint}\n${cancelUrl}\n\n${t.bye}`;
  return { subject: kind === "confirm" ? t.confirmSubject : t.reminderSubject, html, plain };
}

export async function sendReservationMail(r: Reservation, kind: "confirm" | "reminder"): Promise<boolean> {
  const { subject, html, plain } = render(r, kind);
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[mail] RESEND_API_KEY fehlt – nicht gesendet: ${subject} an ${r.email}`);
    return false;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [r.email], subject, html, text: plain }),
  });
  if (!res.ok) console.error(`[mail] Resend-Fehler ${res.status}: ${await res.text()}`);
  return res.ok;
}
