import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import type { Dictionary } from "@/lib/dictionary";

export default function Footer({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h3>{dict.info.hoursTitle}</h3>
            <p>{dict.info.hours}</p>
            <p>{dict.info.hoursDetail}</p>
            <p>{dict.info.closed}</p>
          </div>
          <div>
            <h3>{dict.info.addressTitle}</h3>
            <p>{dict.info.address}</p>
            <p>{dict.info.phone}</p>
          </div>
          <div>
            <h3>{dict.info.legalTitle}</h3>
            <p>
              <Link href={`/${lang}/impressum`}>{dict.legal.imprintTitle}</Link>
              {" · "}
              <Link href={`/${lang}/datenschutz`}>{dict.legal.privacyTitle}</Link>
            </p>
          </div>
        </div>
        <p className="footer-note">{dict.footer.note}</p>
      </div>
    </footer>
  );
}
