import type { Metadata } from "next";
import { getDictionary } from "@/lib/dictionary";
import { type Locale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: `${getDictionary(lang).legal.privacyTitle} – Sofra`, robots: { index: false } };
}

export default async function PrivacyPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDictionary(lang);
  return (
    <div className="container">
      <div className="page-title"><h1>{d.legal.privacyTitle}</h1></div>
      <div className="prose">{d.legal.privacy.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}</div>
    </div>
  );
}
