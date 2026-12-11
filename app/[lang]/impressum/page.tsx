import type { Metadata } from "next";
import { getDictionary } from "@/lib/dictionary";
import { type Locale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: `${getDictionary(lang).legal.imprintTitle} – Sofra`, robots: { index: false } };
}

export default async function ImprintPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDictionary(lang);
  return (
    <div className="container">
      <div className="page-title"><h1>{d.legal.imprintTitle}</h1></div>
      <div className="prose">{d.legal.imprint.map((line) => <p key={line}>{line}</p>)}</div>
    </div>
  );
}
