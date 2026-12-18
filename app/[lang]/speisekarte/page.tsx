import type { Metadata } from "next";
import AddToCart from "@/components/AddToCart";
import CartBar from "@/components/CartBar";
import { getDictionary } from "@/lib/dictionary";
import { type Locale } from "@/lib/i18n";
import { allergenList, chf, menu, t } from "@/lib/menu";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: `${getDictionary(lang).menu.title} – Sofra` };
}

export default async function MenuPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDictionary(lang);
  return (
    <div className="container" style={{ paddingBottom: 56 }}>
      <div className="page-title">
        <h1>{d.menu.title}</h1>
        <p className="muted">{d.menu.intro}</p>
      </div>
      <nav className="tabs" aria-label={d.menu.title}>
        {menu.map((c) => <a key={c.id} href={`#${c.id}`}>{t(c.title, lang)}</a>)}
      </nav>
      {menu.map((c) => (
        <section key={c.id} id={c.id} className="category" aria-labelledby={`h-${c.id}`}>
          <h2 id={`h-${c.id}`}>{t(c.title, lang)}</h2>
          {c.dishes.map((dish) => (
            <div key={dish.id} className="dish-row">
              <div>
                <div className="dish-name">
                  {dish.name}
                  {dish.diet && <span className="badge">{dish.diet === "vegan" ? d.menu.vegan : d.menu.vegetarian}</span>}
                </div>
                <p className="muted">{t(dish.desc, lang)}</p>
                {dish.allergens.length > 0 && <p className="allergens">{d.menu.allergens}: {allergenList(dish, lang)}</p>}
              </div>
              <div className="dish-side">
                <div className="price" style={{ fontWeight: 600 }}>{chf(dish.price)}</div>
                <AddToCart id={dish.id} name={dish.name} labels={{ add: d.order.add, fewer: d.order.fewer, more: d.order.more }} />
              </div>
            </div>
          ))}
        </section>
      ))}
      <p className="allergens" style={{ marginTop: 20 }}>{d.menu.pricesNote}</p>
      <CartBar lang={lang} labels={{ cart: d.order.cart, items: d.order.items, toOrder: d.order.toOrder }} />
    </div>
  );
}
