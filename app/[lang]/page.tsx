import Link from "next/link";
import Photo from "@/components/Photo";
import { getDictionary } from "@/lib/dictionary";
import { type Locale } from "@/lib/i18n";
import { chf, featuredDishes, t } from "@/lib/menu";

export default async function Home({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDictionary(lang);
  return (
    <>
      <div className="container">
        <section className="hero">
          <div className="hero-text">
            <div className="eyebrow">{d.home.eyebrow}</div>
            <h1>{d.home.title}</h1>
            <p className="lead">{d.home.lead}</p>
            <div className="btn-row">
              <Link href={`/${lang}/reservieren`} className="btn btn-primary">{d.home.ctaReserve}</Link>
              <Link href={`/${lang}/bestellen`} className="btn btn-outline">{d.home.ctaOrder}</Link>
            </div>
          </div>
          <Photo label={d.photo.hero} src="/images/abendtisch.jpg" className="hero-photo arch" priority />
        </section>
      </div>

      <section className="section container" aria-labelledby="why">
        <div className="section-head"><h2 id="why">{d.home.whyTitle}</h2></div>
        <div className="why">
          {d.home.why.map((w) => (
            <div key={w.title} className="why-card">
              <h3>{w.title}</h3>
              <p className="muted">{w.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section container" aria-labelledby="dishes">
        <div className="section-head">
          <h2 id="dishes">{d.home.dishesTitle}</h2>
          <Link href={`/${lang}/speisekarte`}>{d.home.fullMenu} →</Link>
        </div>
        <div className="dishes">
          {featuredDishes.map((dish) => (
            <article key={dish.id} className="dish-card">
              <Photo label={t(dish.photo, lang)} src={dish.image} className="arch-sm" />
              <div className="dish-top"><span>{dish.name}</span><span className="price">{chf(dish.price)}</span></div>
              <p className="muted">{t(dish.desc, lang)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section container">
        <div className="split">
          <Photo label={d.photo.kitchen} src="/images/kueche.jpg" className="arch-sm" />
          <div style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start" }}>
            <h2 style={{ fontSize: "clamp(28px, 4vw, 38px)" }}>{d.home.storyTitle}</h2>
            <p className="muted">{d.home.storyText}</p>
            <Link href={`/${lang}/geschichte`}>{d.home.storyLink} →</Link>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="band">
          <div>
            <h2>{d.home.groupsTitle}</h2>
            <p className="muted">{d.home.groupsText}</p>
          </div>
          <Link href={`/${lang}/kontakt`} className="btn btn-gold">{d.home.groupsCta}</Link>
        </div>
      </section>
    </>
  );
}
