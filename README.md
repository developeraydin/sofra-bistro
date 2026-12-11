# Sofra – Anatolische Küche in Chur

Lernprojekt: Website für ein (fiktives) anatolisches Bistro in Chur, mit KI geplant, gestaltet und gebaut.

- **Technik:** Next.js 15 (App Router), TypeScript, eigene Schriften (Playfair Display, Work Sans) ohne Google-Server
- **Sprachen:** Deutsch (Ausgangssprache), Englisch, Türkisch, Rätoromanisch (Sursilvan, Entwurf – muss geprüft werden)
- **Texte:** `lib/dictionary.ts` · **Speisekarte:** `lib/menu.ts`

## Starten

```bash
npm install
npm run dev
```

Dann http://localhost:3000 öffnen.

## Stand

- [x] 5a – Vitrine: Startseite, Speisekarte, Geschichte, Kontakt, Impressum, Datenschutz (Platzhalter)
- [ ] 5b – Online-Reservierung mit freien Zeiten und Bestätigungs-E-Mail
- [ ] 5c – Take-away: Warenkorb, Abholzeit, Bezahlung (TWINT, Karte)

Alles in eckigen Klammern, z. B. `[TELEFON]`, ist ein Platzhalter für echte Angaben.

## Bildnachweis

- Abendtisch, Meze-Platte, Lamm: Unsplash (Unsplash-Lizenz)
- Mantı, Küche: iStock-Vorschaubilder, **nicht lizenziert** – nur für dieses private Lernprojekt. Für eine echte Nutzung lizenzieren oder ersetzen.
