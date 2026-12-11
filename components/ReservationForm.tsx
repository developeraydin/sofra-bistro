"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { bookableDays } from "@/lib/booking";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";

type Slot = { time: string; free: number; available: boolean };
type T = Dictionary["reserve"];

const intlLocale: Record<Locale, string> = { de: "de-CH", en: "en-GB", tr: "tr-TR", rm: "de-CH" };

export default function ReservationForm({ lang, t, phone }: { lang: Locale; t: T; phone: string }) {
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
      if (res.ok) { setMailed(Boolean(data.mailed)); setStep(3); return; }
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
          <button type="button" className="btn btn-outline" onClick={() => { setStep(1); setTime(null); setForm({ ...form, note: "" }); }}>{t.again}</button>
        </div>
      )}
    </div>
  );
}

