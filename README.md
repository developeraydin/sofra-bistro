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

## Umgebungsvariablen (Vercel)

| Name | Wozu |
| --- | --- |
| `DATABASE_URL` | Neon Postgres (wird von der Vercel-Integration gesetzt) |
| `RESEND_API_KEY` | E-Mails über Resend |
| `CRON_SECRET` | schützt den täglichen Erinnerungs-Job |
| `STRIPE_SECRET_KEY` | Stripe (Testmodus: `sk_test_…`) für Take-away-Zahlungen |
| `STRIPE_WEBHOOK_SECRET` | optional: Stripe-Webhook `/api/stripe/webhook` |
| `ADMIN_PASSWORD` | Passwort für die Küchenliste unter `/kueche` |
| `BUSINESS_WHATSAPP` | WhatsApp-Nummer des Restaurants (Knopf auf der Bestätigungsseite) |
| `RESTAURANT_EMAIL` | optional: Restaurant erhält eine Mail bei jeder neuen oder stornierten Reservierung |
| `SITE_URL`, `MAIL_FROM` | optional |

Lokal ohne `DATABASE_URL` nutzt `npm run dev` eine Test-Datenbank im Arbeitsspeicher (PGlite).

## Küchenliste

`/kueche` zeigt alle Reservierungen nach Tag und Uhrzeit, stornierte durchgestrichen, aktualisiert sich jede Minute und lässt sich als CSV (Excel) herunterladen oder ausdrucken.

## Stand

- [x] 5a – Vitrine: Startseite, Speisekarte, Geschichte, Kontakt, Impressum, Datenschutz (Platzhalter)
- [x] 5b – Online-Reservierung mit freien Zeiten, Bestätigungs- und Erinnerungs-E-Mail, Stornolink
- [x] 5c – Take-away: Warenkorb, Abholzeit, Bezahlung über Stripe (TWINT, Karte; Testmodus), Küchenansicht mit «Bereit»/«Abgeholt»

Alles in eckigen Klammern, z. B. `[TELEFON]`, ist ein Platzhalter für echte Angaben.

## Bildnachweis

- Abendtisch, Meze-Platte, Lamm: Unsplash (Unsplash-Lizenz)
- Mantı, Küche: iStock-Vorschaubilder, **nicht lizenziert** – nur für dieses private Lernprojekt. Für eine echte Nutzung lizenzieren oder ersetzen.
