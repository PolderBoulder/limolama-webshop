# Test- en implementatieplan (oplevering 10)

## Wat er nu getest is

| Soort | Commando | Dekking |
|-------|----------|---------|
| Typecheck | `npm run typecheck` | Volledige codebase |
| Unit tests (15) | `npm test` | Prijsopbouw, staffels, verzending/gratis-grens, cadeauverpakking, btw, kortingscodes, ontwerpvalidatie (leeg, grenzen, kleine tekst, tekens, beeldkwaliteit, rechten, overlap), sanering van ontwerp-JSON, escaping in SVG, productiebestand, TOTP (RFC 6238) |
| End-to-end rooktest | `npm run build && npm start` en daarna `BASE_URL=http://localhost:3000 node scripts/e2e.mjs` | Desktop (1440 px) en mobiel (390 px): zoeken, productpagina en live prijs, studio (template, tekst, validatiefout, undo, upload, rechtencheck), winkelwagen, checkout (korting, verplichte bevestigingen), demobetaling, bevestiging, winkelwagen leeg, Mijn ontwerpen. Beheer: inloggen, productie-SVG, statusregel met eindcontrole, prijswijziging direct zichtbaar in de shop |
| API-controles | Zie `scripts/e2e.mjs` en handmatig | Ontwerp buiten gravuregebied geweigerd, checkout zonder akkoord geweigerd, mislukte en geslaagde betaling, upload met nep-PNG (SVG/HTML) geweigerd |

De e2e-test gebruikt `playwright-core` met een lokaal geïnstalleerde Chrome (`CHROME_PATH`).

## Nog te testen vóór livegang

- Tablet (768–1024 px) en Safari op iOS; touch-slepen in de studio op echte toestellen.
- Echte Mollie-testbetalingen (testsleutel) voor alle methoden, inclusief webhook vanaf een publieke URL.
- Lighthouse (doel: performance > 90, accessibility > 95) op de productieserver, plus een WCAG-controle met schermlezer (VoiceOver/NVDA).
- Proefproductie: download de SVG voor elk product en materiaal, controleer schaal, gravuregebied, fonts en contrast in de praktijk. Stel per materiaal de echte gravurekleur bij in de database.
- Belastingtest van uploads (grote foto's) en opruimen volgens bewaarbeleid.

## Stappen naar livegang

1. **Repository en hosting.** Code in een (private) GitHub-repo. Hosting met een blijvende schijf voor SQLite en uploads (bijv. een VPS of Fly.io/Railway met volume), of direct PostgreSQL + objectopslag. Dagelijkse back-up van `data/` (database + uploads) naar externe opslag, met een maandelijkse hersteltest.
2. **Omgevingsvariabelen** (zie `.env.example`): `APP_MODE=production`, `SITE_URL`, `SESSION_SECRET` (≥ 32 tekens), `ADMIN_PASSWORD`, `ADMIN_TOTP_SECRET` (base32, in authenticator-app zetten), `PAYMENT_PROVIDER=mollie`, `MOLLIE_API_KEY`.
3. **Betalen.** Mollie-account met KvK-gegevens; methoden activeren (iDEAL | Wero, Bancontact, creditcard, Apple Pay, Google Pay, PayPal). Eerst met testsleutel testen.
4. **E-mail.** Een transactionele e-maildienst aan `queueEmail` koppelen, met SPF/DKIM/DMARC op het domein.
5. **Catalogus.** Per product: echte prijs (demovlag uit), echte foto's, maten en gravuregebieden na proefproductie, voedselcontact en kinderveiligheid vastleggen waar nodig. Het dashboard toont open punten.
6. **Juridisch.** Bedrijfsgegevens, voorwaarden, privacyverklaring, retourbeleid en bewaartermijnen laten controleren. Herroepingsfunctie is aanwezig (verplicht sinds 19 juni 2026).
7. **SEO.** Na livegang: Search Console, sitemap indienen, Merchant Center-feed (`/api/feed`).
8. **Monitoring.** Uptime-monitor, foutmonitoring (bijv. Sentry) en serverlogs. Het auditlog in de database registreert beheeracties.

## Fase 2 (voorstel, in volgorde van waarde)

1. Echte e-mailverzending + abandoned-cart-mail (alleen met toestemming).
2. Klantaccounts (optioneel) met ontwerpen op alle apparaten en herhaalbestellingen.
3. B2B-portal: bulkbestelling met CSV-namen direct in de studio, digitale proefgoedkeuring, facturen (pdf).
4. Productie-export: tekst omzetten naar paden, batchexport per materiaal (nesting).
5. Geverifieerde reviews (via een onafhankelijke dienst).
6. Contentbeheer (headless CMS) voor inspiratie en landingspagina's.
7. Meerdere beheerders met rollen.

## Risico's en afhankelijkheden

- **Preview vs. werkelijkheid:** de visual is gesimuleerd. Kalibreer gravurekleuren en schaal met echte proefstukken. Indicatie-teksten staan overal waar de preview getoond wordt.
- **Fonts in productie:** het SVG-bestand bevat tekst; de productie-pc moet dezelfde (gratis Google) fonts hebben, of tekst omzetten naar paden.
- **SQLite op één server:** prima voor de start; bij horizontaal schalen naar PostgreSQL.
- **Foto-uploads:** afbeeldingen van klanten zijn persoonsgegevens. Het bewaarbeleid staat nu op 30 dagen voor ongebruikte uploads; leg de termijn voor bestelde uploads vast.
