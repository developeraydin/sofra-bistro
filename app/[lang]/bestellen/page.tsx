import type { Metadata } from "next";
import OrderForm from "@/components/OrderForm";
import { getDictionary } from "@/lib/dictionary";
import { type Locale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: `${getDictionary(lang).order.title} – Sofra` };
}

export default async function OrderPage({ params, searchParams }: { params: Promise<{ lang: Locale }>; searchParams: Promise<{ abgebrochen?: string }> }) {
  const { lang } = await params;
  const { abgebrochen } = await searchParams;
  const d = getDictionary(lang);
  return (
    <div className="container" style={{ paddingBottom: 64 }}>
      <div className="page-title">
        <h1>{d.order.title}</h1>
        <p className="muted">{d.order.intro}</p>
      </div>
      <OrderForm lang={lang} t={d.order} r={d.reserve} phone={d.info.phone} cancelled={Boolean(abgebrochen)} />
    </div>
  );
}
