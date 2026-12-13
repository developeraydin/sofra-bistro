import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/work-sans/400.css";
import "@fontsource/work-sans/500.css";
import "@fontsource/work-sans/600.css";
import "../globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomBar from "@/components/BottomBar";
import { getDictionary } from "@/lib/dictionary";
import { htmlLang, isLocale, locales } from "@/lib/i18n";

// Nur die vier Sprachen sind gültig; alles andere (z. B. /robots.txt) ergibt 404 statt eines Fehlers.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    title: dict.meta.title,
    description: dict.meta.description,
    // Lernprojekt: nicht in Suchmaschinen aufnehmen.
    robots: { index: false, follow: false },
    alternates: { languages: Object.fromEntries(locales.map((l) => [htmlLang[l], `/${l}`])) },
  };
}

export const viewport: Viewport = { themeColor: "#1e1612", width: "device-width", initialScale: 1 };

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  return (
    <html lang={htmlLang[lang]}>
      <body>
        <Header lang={lang} dict={dict} />
        <main>{children}</main>
        <Footer lang={lang} dict={dict} />
        <BottomBar lang={lang} dict={dict} />
      </body>
    </html>
  );
}
