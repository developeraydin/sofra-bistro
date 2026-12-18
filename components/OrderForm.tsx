"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/lib/cart";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";
import { cartTotalCents, dishById, formatChf, pickupDays, priceCents } from "@/lib/ordering";

type T = Dictionary["order"];
type R = Dictionary["reserve"];
type Slot = { time: string; available: boolean };
const intlLocale: Record<Locale, string> = { de: "de-CH", en: "en-GB", tr: "tr-TR", rm: "de-CH" };

export default function OrderForm({ lang, t, r, phone, cancelled }: { lang: Locale; t: T; r: R; phone: string; cancelled: boolean }) {
  const cart = useCart();
  const days = useMemo(() => pickupDays(), []);
  const [date, setDate] = useState(days[0]);
  const [time, setTime] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", note: "", website: "" });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(cancelled ? t.abgebrochen : null);
  const [offline, setOffline] = useState(false);

  const label = (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(intlLocale[lang], { ...o, timeZone: "UTC" }).format(new Date(d + "T12:00:00Z"));

  async function loadSlots(d: string) {
    setSlots(null);
    try {
      const res = await fetch(`/api/pickup?date=${d}`);
      if (res.status === 503) { setOffline(true); return; }
      const data = await res.json();
      setSlots(data.slots ?? []);
      setTime((cur) => (cur && data.slots?.some((s: Slot) => s.time === cur && s.available) ? cur : null));
    } catch { setSlots([]); }
  }
  useEffect(() => { loadSlots(date); }, [date]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!time) return;
    setSending(true); setError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: cart.lines, date, time, lang, ...form }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) { window.location.href = data.url; return; }
      if (res.status === 503) { setOffline(true); return; }
      if (data.error === "full" || data.error === "closed") { setError(data.error === "full" ? t.errorFull : t.errorClosed); setTime(null); loadSlots(date); }
      else setError(data.error === "invalid" || data.error === "empty" ? t.errorInvalid : t.errorServer);
    } catch { setError(t.errorServer); }
    setSending(false);
  }

  if (offline) {
    return <div className="notice"><h2 style={{ fontSize: 24 }}>{t.soonTitle}</h2><p className="muted">{t.soonText}</p><p>{phone}</p></div>;
  }

  if (cart.count === 0) {
    return (
      <div className="notice">
        {error && <p className="form-error" role="alert">{error}</p>}
        <p className="muted">{t.empty}</p>
        <Link href={`/${lang}/speisekarte`} className="btn btn-primary">{t.toMenu}</Link>
      </div>
    );
  }

  return (
    <form className="booking order" onSubmit={submit}>
      {error && <p className="form-error" role="alert">{error}</p>}

      <section className="booking-body">
        <h2 className="order-h">{t.cart}</h2>
        <ul className="order-lines">
          {cart.lines.map((l) => {
            const d = dishById(l.id)!;
            return (
              <li key={l.id}>
                <span className="order-name">{d.name}</span>
                <div className="qty" role="group" aria-label={d.name}>
                  <button type="button" aria-label={`${d.name}: ${t.fewer}`} onClick={() => cart.setQty(l.id, l.qty - 1)}>−</button>
                  <output>{l.qty}</output>
                  <button type="button" aria-label={`${d.name}: ${t.more}`} onClick={() => cart.setQty(l.id, l.qty + 1)}>+</button>
                </div>
                <span className="price order-sum">{formatChf(priceCents(d) * l.qty)}</span>
              </li>
            );
          })}
        </ul>
        <div className="order-total"><span>{t.total}</span><span>{formatChf(cartTotalCents(cart.lines))}</span></div>
        <Link href={`/${lang}/speisekarte`}>+ {t.toMenu}</Link>
      </section>

      <section className="booking-body">
        <h2 className="order-h">{t.pickupTitle}</h2>
        <fieldset>
          <legend>{t.pickupDay} <span className="faint">· {r.closedNote}</span></legend>
          <div className="days">
            {days.map((d) => (
              <button key={d} type="button" className={d === date ? "chip on" : "chip"} aria-pressed={d === date} onClick={() => setDate(d)}>
                <span className="chip-small">{label(d, { weekday: "short" })}</span>
                <span className="chip-big">{label(d, { day: "numeric" })}</span>
                <span className="chip-small">{label(d, { month: "short" })}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>{t.pickupTime}</legend>
          {slots === null ? <p className="faint">{t.loadingSlots}</p>
            : slots.some((s) => s.available) ? (
              <div className="times">
                {slots.map((s) => (
                  <button key={s.time} type="button" disabled={!s.available} aria-pressed={s.time === time}
                    className={s.time === time ? "slot on" : "slot"} onClick={() => setTime(s.time)}>{s.time}</button>
                ))}
              </div>
            ) : <p className="hint-box">{t.noSlots}</p>}
        </fieldset>
      </section>

      <section className="booking-body">
        <h2 className="order-h">{t.contactTitle}</h2>
        <label>{r.name}<input required minLength={2} maxLength={100} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>{r.phone}<input required type="tel" autoComplete="tel" placeholder="+41" pattern="[+0-9][0-9 /-]{6,24}" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
        <label>{r.email}<input required type="email" autoComplete="email" maxLength={200} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>{r.note}<input maxLength={300} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></label>
        <label className="honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></label>
        <label className="check">
          <input type="checkbox" required />
          <span>{r.privacyBefore}<Link href={`/${lang}/datenschutz`} target="_blank">{r.privacyLink}</Link>{r.privacyAfter}</span>
        </label>
        <p className="hint-box" style={{ fontSize: 14 }}>{t.testNote}</p>
        <button type="submit" className="btn btn-primary" disabled={!time || sending}>{sending ? t.paying : `${t.pay} · ${formatChf(cartTotalCents(cart.lines))}`}</button>
      </section>
    </form>
  );
}
