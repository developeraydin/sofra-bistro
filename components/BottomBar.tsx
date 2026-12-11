import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import type { Dictionary } from "@/lib/dictionary";

// Auf dem Handy immer sichtbar: die zwei wichtigsten Aktionen.
export default function BottomBar({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  return (
    <div className="bottom-bar">
      <Link href={`/${lang}/reservieren`} className="btn btn-primary">{dict.nav.reserve}</Link>
      <Link href={`/${lang}/bestellen`} className="btn btn-gold">{dict.nav.order}</Link>
    </div>
  );
}
