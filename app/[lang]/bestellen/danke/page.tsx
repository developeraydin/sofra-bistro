import type { Metadata } from "next";
import Link from "next/link";
import ClearCart from "@/components/ClearCart";
import { getDictionary } from "@/lib/dictionary";
import { type Locale } from "@/lib/i18n";
import { formatChf } from "@/lib/ordering";
import { finalizePaid } from "@/lib/server/checkout";
import { formatDate } from "@/lib/server/email";
import { findOrderBySession } from "@/lib/server/orders";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false } };

export default async function ThanksPage({ params, searchParams }: { params: Promise<{ lang: Locale }>; searchParams: Promise<{ session_id?: string }> }) {
  const { lang } = await params;
  const { session_id = "" } = await searchParams;
  const t = getDictionary(lang).order;
  let order = null;
  if (session_id.startsWith("cs_")) {
    try { order = (await finalizePaid(session_id)) ?? null; } catch (e) { console.error(e); }
    if (!order) order = await findOrderBySession(session_id);
  }
  const paid = order && order.status !== "pending_payment";

  return (
    <div className="container" style={{ paddingBottom: 64 }}>
      <div className="page-title"><h1>{t.title}</h1></div>
      {!order ? <div className="notice"><p>{t.notFound}</p></div>
        : !paid ? <div className="notice"><h2 style={{ fontSize: 24 }}>{t.pendingTitle}</h2><p className="muted">{t.pendingText}</p></div>
        : (
          <div className="notice booking done">
            <ClearCart />
            <div className="done-icon" aria-hidden="true">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            </div>
            <h2 style={{ fontSize: 30 }}>{t.thanksTitle}</h2>
            <p className="muted">{t.thanksText}</p>
            <div className="hint-box" style={{ width: "100%" }}>
              <div className="faint" style={{ fontSize: 13 }}>{t.code}</div>
              <div className="pickup-code">{order.code}</div>
              <div>{t.pickupAt}: {formatDate(order.pickup_date, lang)} · {order.pickup_time}</div>
            </div>
            <ul className="order-lines" style={{ width: "100%" }}>
              {order.items.map((i) => <li key={i.id}><span className="order-name">{i.qty} × {i.name}</span><span className="price order-sum">{formatChf(i.qty * i.unit_cents)}</span></li>)}
            </ul>
            <div className="order-total" style={{ width: "100%" }}><span>{t.total}</span><span>{formatChf(order.total_cents)}</span></div>
            <p className="faint">{t.codeHint}</p>
            <Link href={`/${lang}/speisekarte`} className="btn btn-outline">{t.again}</Link>
          </div>
        )}
    </div>
  );
}
