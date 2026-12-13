"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { bookableDays } from "@/lib/booking";
import { buildIcs, googleCalendarUrl, waLink, type CalendarEvent } from "@/lib/calendar";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";

type Slot = { time: string; free: number; available: boolean };
type T = Dictionary["reserve"];

const intlLocale: Record<Locale, string> = { de: "de-CH", en: "en-GB", tr: "tr-TR", rm: "de-CH" };

export default function ReservationForm({ lang, t, phone, whatsapp }: { lang: Locale; t: T; phone: string; whatsapp?: string }) {
  const days = useMemo(() => bookableDays(14), []);
  const [step, setStep] = useState(1);
  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState(days[0]);
  const [time, setTime] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [mailed, setMailed] = useState(false);
  const [bookingId, setBookingId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", note: "", website: "" });
  const isGroup = guests >= 8;

  const persons = (n: number) => (n === 1 ? t.personsOne : t.personsMany.replace("{n}", String(n)));
  const dayLabel = (d: string, opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(intlLocale[lang], { ...opts, timeZone: "UTC" }).format(new Date(d + "T12:00:00Z"));

  useEffect(() => {
    if (isGroup) return;
    let cancelled = false;
    setSlots(null);
    fetch(`/api/availability?date=${date}&guests=${guests}`)
      .then(async (res) => {
        if (res.status === 503) { if (!cancelled) setOffline(true); return; }
        const data = await res.json();
        if (cancelled) return;
        setSlots(data.slots ?? []);
        if (time && !data.slots?.find((s: Slot) => s.time === time && s.available)) setTime(null);
      })
      .catch(() => !cancelled && setSlots([]));
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, guests, isGroup]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true); setError(null);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, time, guests, lang, ...form }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { setMailed(Boolean(data.mailed)); setBookingId(data.id ?? null); setStep(3); return; }
      if (data.error === "full" || data.error === "closed") {
        setError(data.error === "full" ? t.errorFull : t.errorClosed);
        setTime(null); setStep(1);
        setSlots(null);
        const again = await fetch(`/api/availability?date=${date}&guests=${guests}`).then((r) => r.json());
        setSlots(again.slots ?? []);
      } else setError(data.error === "invalid" ? t.errorInvalid : t.errorServer);
    } catch { setError(t.errorServer); }
    finally { setSending(false); }
  }

  const summary = `${persons(guests)} · ${dayLabel(date, { weekday: "long", day: "numeric", month: "long" })} · ${time ?? ""}`;

  const calEvent = (): CalendarEvent => ({
    uid: `g${bookingId ?? Date.now()}`, date, time: time ?? "19:00",
    title: t.calendarTitle.replace("{n}", persons(guests)), description: summary,
  });
  function downloadIcs() {
    const blob = new Blob([buildIcs(calEvent())], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "sofra.ics"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  if (offline) {
    return (
      <div className="notice">
        <h2 style={{ fontSize: 24 }}>{t.soonTitle}</h2>
        <p className="muted">{t.soonText}</p>
        <p>{phone}</p>
      </div>
    );
  }

  return (
    <div className="booking">
      <ol className="steps" aria-label={t.title}>
        {t.steps.map((label, i) => (
          <li key={label} className={i < step ? "on" : ""} aria-current={i + 1 === step ? "step" : undefined}>{label}</li>
        ))}
      </ol>

      {error && <p className="form-error" role="alert">{error}</p>}

      {step === 1 && (
        <div className="booking-body">
          <fieldset>
            <legend>{t.guests}</legend>
            <div className="counter">
              <button type="button" aria-label={t.fewer} onClick={() => setGuests(Math.max(1, guests - 1))} disabled={guests <= 1}>−</button>
              <output aria-live="polite">{guests}</output>
              <button type="button" aria-label={t.more} onClick={() => setGuests(Math.min(8, guests + 1))} disabled={guests >= 8}>+</button>
            </div>
            {isGroup && (
              <p className="hint-box">{t.groupNote} <Link href={`/${lang}/kontakt`}>{t.groupLink}</Link></p>
            )}
          </fieldset>

          {!isGroup && (
            <>
              <fieldset>
                <legend>{t.date} <span className="faint">· {t.closedNote}</span></legend>
                <div className="days">
                  {days.map((d) => (
                    <button key={d} type="button" className={d === date ? "chip on" : "chip"} aria-pressed={d === date}
                      onClick={() => { setDate(d); setError(null); }}>
                      <span className="chip-small">{dayLabel(d, { weekday: "short" })}</span>
                      <span className="chip-big">{dayLabel(d, { day: "numeric" })}</span>
                      <span className="chip-small">{dayLabel(d, { month: "short" })}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend>{t.time}</legend>
                {slots === null ? <p className="faint">{t.loading}</p>
                  : slots.some((s) => s.available) ? (
                    <>
                      <div className="times">
                        {slots.map((s) => (
                          <button key={s.time} type="button" disabled={!s.available} aria-pressed={s.time === time}
                            className={s.time === time ? "slot on" : "slot"} onClick={() => setTime(s.time)}>{s.time}</button>
                        ))}
                      </div>
                      <p className="faint" style={{ fontSize: 13 }}>{t.timesHint}</p>
                    </>
                  ) : <p className="hint-box">{t.noTimes}</p>}
              </fieldset>

              <div className="booking-actions">
                <button type="button" className="btn btn-primary" disabled={!time} onClick={() => { setError(null); setStep(2); }}>{t.next}</button>
              </div>
            </>
          )}
        </div>
      )}

      {step === 2 && (
        <form className="booking-body" onSubmit={submit}>
          <p className="hint-box">{summary}</p>
          <label>{t.name}<input required minLength={2} maxLength={100} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>{t.phone}<input required type="tel" autoComplete="tel" placeholder="+41" pattern="[+0-9][0-9 /-]{6,24}" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
          <label>{t.email}<input required type="email" autoComplete="email" maxLength={200} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label>{t.note}<input maxLength={300} placeholder={t.notePlaceholder} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></label>
          <label className="honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></label>
          <label className="check">
            <input type="checkbox" required />
            <span>{t.privacyBefore}<Link href={`/${lang}/datenschutz`} target="_blank">{t.privacyLink}</Link>{t.privacyAfter}</span>
          </label>
          <div className="booking-actions">
            <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>{t.back}</button>
            <button type="submit" className="btn btn-primary" disabled={sending}>{sending ? t.sending : t.submit}</button>
          </div>
        </form>
      )}

      {step === 3 && (
        <div className="booking-body done">
          <div className="done-icon" aria-hidden="true">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </div>
          <h2>{t.doneTitle}</h2>
          <p className="muted">{t.doneText} {mailed ? t.doneMailed : t.doneNoMail}</p>
          <p className="hint-box">{summary}</p>
          <div className="btn-row">
            <button type="button" className="btn btn-gold" onClick={downloadIcs}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ marginRight: 8 }}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5" /></svg>
              {t.addCalendar}
            </button>
            <a className="btn btn-outline" href={googleCalendarUrl(calEvent())} target="_blank" rel="noopener noreferrer">{t.googleCalendar}</a>
          </div>
          {whatsapp && (
            <a className="btn whatsapp" href={waLink(whatsapp, t.whatsappText.replace("{summary}", summary))} target="_blank" rel="noopener noreferrer">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ marginRight: 8 }}><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z" /></svg>
              {t.whatsappUs}
            </a>
          )}
          <button type="button" className="btn btn-outline" onClick={() => { setStep(1); setTime(null); setBookingId(null); setForm({ ...form, note: "" }); }}>{t.again}</button>
        </div>
      )}
    </div>
  );
}

