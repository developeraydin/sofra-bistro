import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/lib/dictionary";
import { type Locale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: `${getDictionary(lang).order.title} – Sofra` };
}

// Schritt 5c ersetzt diese Seite durch Warenkorb, Abholzeit und Bezahlung.
export default async function OrderPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDictionary(lang);
  return (
    <div className="container" style={{ paddingBottom: 64 }}>
      <div className="page-title"><h1>{d.order.title}</h1></div>
      <div className="notice">
        <h2 style={{ fontSize: 24 }}>{d.order.soonTitle}</h2>
        <p className="muted">{d.order.soonText}</p>
        <p>{d.info.phone}</p>
        <Link href={`/${lang}/speisekarte`} className="btn btn-outline">{d.order.toMenu}</Link>
      </div>
    </div>
  );
}
