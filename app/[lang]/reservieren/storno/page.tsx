import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getDictionary } from "@/lib/dictionary";
import { type Locale } from "@/lib/i18n";
import { formatDate } from "@/lib/server/email";
import { cancelByToken, findByToken } from "@/lib/server/reservations";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false } };

// Storno in zwei Schritten (anzeigen, dann bestätigen), damit E-Mail-Scanner nichts versehentlich stornieren.
export default async function CancelPage({ params, searchParams }: {
  params: Promise<{ lang: Locale }>; searchParams: Promise<{ token?: string; done?: string }>;
}) {
  const { lang } = await params;
  const { token = "", done } = await searchParams;
  const t = getDictionary(lang).reserve;
  const r = token ? await findByToken(token) : null;

  async function cancel() {
    "use server";
    await cancelByToken(token);
    redirect(`/${lang}/reservieren/storno?token=${encodeURIComponent(token)}&done=1`);
  }

  return (
    <div className="container" style={{ paddingBottom: 64 }}>
      <div className="page-title"><h1>{t.cancelTitle}</h1></div>
      <div className="notice">
        {!r ? <p>{t.notFound}</p>
          : r.status === "cancelled" || done ? <p>{t.cancelled}</p>
          : (
            <>
              <p className="hint-box">{(r.guests === 1 ? t.personsOne : t.personsMany.replace("{n}", String(r.guests)))} · {formatDate(r.date, lang)} · {r.time}</p>
              <p>{t.cancelQuestion}</p>
              <form action={cancel}><button type="submit" className="btn btn-primary">{t.cancelButton}</button></form>
            </>
          )}
      </div>
    </div>
  );
}
