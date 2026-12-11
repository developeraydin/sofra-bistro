"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { type Locale } from "@/lib/i18n";
import LanguageMenu from "./LanguageMenu";
import type { Dictionary } from "@/lib/dictionary";

export default function Header({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const links = [
    { href: `/${lang}/speisekarte`, label: dict.nav.menu },
    { href: `/${lang}/geschichte`, label: dict.nav.story },
    { href: `/${lang}/kontakt`, label: dict.nav.contact },
  ];

  return (
    <header className="header">
      <div className="container header-inner">
        <Link href={`/${lang}`} className="logo" onClick={() => setOpen(false)}>Sofra</Link>
        <nav id="hauptmenu" className={open ? "nav open" : "nav"} aria-label="Hauptnavigation">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="nav-link"
              aria-current={pathname === l.href ? "page" : undefined} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="header-right">
        <LanguageMenu lang={lang} label={dict.nav.language} />
        <div className="nav-cta">
          <Link href={`/${lang}/bestellen`} className="btn btn-outline">{dict.nav.order}</Link>
          <Link href={`/${lang}/reservieren`} className="btn btn-primary">{dict.nav.reserve}</Link>
        </div>
        <button className="menu-toggle" aria-expanded={open} aria-controls="hauptmenu"
          aria-label={open ? dict.nav.closeMenu : dict.nav.openMenu} onClick={() => setOpen(!open)}>
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
        </div>
      </div>
      <div className="kilim" aria-hidden="true" />
    </header>
  );
}
