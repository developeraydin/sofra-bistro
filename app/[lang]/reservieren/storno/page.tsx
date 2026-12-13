import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDictionary } from "@/lib/dictionary";
import { type Locale } from "@/lib/i18n";
import { formatDate, notifyRestaurant, sendReservationMail } from "@/lib/server/email";
import { cancelByToken, findByToken } from "@/lib/server/reservations";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false } };

// Storno in zwei Schritten (anzeigen, dann bestätigen), damit E-Mail-Scanner nichts versehentlich stornieren.
export default async function CancelPage({ params, searchParams }: {
  params: Promise<{ lang: Locale }>; searchParams: Promise<{ token?: string }>;
}) {
  const { lang } = await params;
  const { token = "" } = await searchParams;
  const t = getDictionary(lang).reserve;
  const r = token ? await findByToken(token) : null;

  async function cancel() {
    "use server";
    const { reservation, changed } = await cancelByToken(token);
    if (reservation && changed) {
      await sendReservationMail(reservation, "cancel");
      await notifyRestaurant(reservation, "cancelled");
    }
    redirect(`/${lang}/reservieren/storno?token=${encodeURIComponent(token)}`);
  }

  const summary = r
    ? `${r.guests === 1 ? t.personsOne : t.personsMany.replace("{n}", String(r.guests))} · ${formatDate(r.date, lang)} · ${r.time}`
    : "";

  return (
    <div className="container" style={{ paddingBottom: 64 }}>
      <div className="page-title"><h1>{t.cancelTitle}</h1></div>
      {!r ? (
        <div className="notice"><p>{t.notFound}</p></div>
      ) : r.status === "cancelled" ? (
        <div className="notice">
          <div className="done-icon" aria-hidden="true">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </div>
          <h2 style={{ fontSize: 28 }} role="status">{t.cancelled}</h2>
          <p className="hint-box" style={{ textDecoration: "line-through" }}>{summary}</p>
          <p className="muted">{t.cancelMailed}</p>
          <Link href={`/${lang}/reservieren`} className="btn btn-primary">{t.again}</Link>
        </div>
      ) : (
        <div className="notice">
          <p className="hint-box">{summary}</p>
          <p>{t.cancelQuestion}</p>
          <form action={cancel}><button type="submit" className="btn btn-primary">{t.cancelButton}</button></form>
        </div>
      )}
    </div>
  );
}
