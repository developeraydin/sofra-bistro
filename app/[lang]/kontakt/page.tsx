import type { Metadata } from "next";
import MapEmbed from "@/components/MapEmbed";
import { getDictionary } from "@/lib/dictionary";
import { type Locale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: `${getDictionary(lang).contact.title} – Sofra` };
}

export default async function ContactPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDictionary(lang);
  return (
    <div className="container">
      <div className="page-title">
        <h1>{d.contact.title}</h1>
        <p className="muted">{d.contact.intro}</p>
      </div>
      <div className="split" style={{ alignItems: "flex-start", padding: "24px 0 64px" }}>
        <div className="prose" style={{ paddingBottom: 0 }}>
          <div><h2 style={{ fontSize: 22, marginBottom: 6 }}>{d.info.addressTitle}</h2><p>{d.info.address}</p><p>{d.info.phone}</p><p>{d.contact.email}</p></div>
          <div><h2 style={{ fontSize: 22, marginBottom: 6 }}>{d.info.hoursTitle}</h2><p>{d.info.hours}</p><p>{d.info.hoursDetail}</p><p>{d.info.closed}</p></div>
          <p className="muted">{d.contact.transport}</p>
        </div>
        <MapEmbed title={d.contact.mapPlaceholder} note={d.contact.mapNote} linkLabel={d.contact.openInMaps} />
      </div>
    </div>
  );
}
