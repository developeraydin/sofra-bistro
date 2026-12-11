import type { Metadata } from "next";
import Link from "next/link";
import Photo from "@/components/Photo";
import { getDictionary } from "@/lib/dictionary";
import { type Locale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: `${getDictionary(lang).story.title} – Sofra` };
}

export default async function StoryPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDictionary(lang);
  return (
    <div className="container">
      <div className="page-title"><h1>{d.story.title}</h1></div>
      <div className="split" style={{ alignItems: "flex-start", paddingBottom: 64 }}>
        <div className="prose" style={{ paddingBottom: 0 }}>
          {d.story.paragraphs.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
          <div><Link href={`/${lang}/reservieren`} className="btn btn-primary">{d.home.ctaReserve}</Link></div>
        </div>
        <Photo label={d.photo.kitchen} src="/images/kueche.jpg" className="arch" />
      </div>
    </div>
  );
}
