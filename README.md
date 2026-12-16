# Limolama webshop · fase 1 (MVP)

Webshop voor gepersonaliseerde designproducten met een interactieve personalisatiestudio, checkout, betaalkoppeling en beheeromgeving.

> **Demo-omgeving.** Alle prijzen zijn voorbeeldprijzen. Productvisuals zijn gegenereerde, indicatieve weergaven. Juridische teksten zijn concepten.

## Snel starten

```bash
npm install
cp .env.example .env.local   # optioneel; zonder .env draait alles in demomodus
npm run dev                  # http://localhost:3000
```

De database (`data/limolama.db`) wordt bij de eerste start automatisch aangemaakt en gevuld met 30 producten, 10 materialen en 2 kortingscodes (`WELKOM10`, `DEMO5`). Opnieuw beginnen: verwijder de map `data/`.

- Beheer: http://localhost:3000/admin, wachtwoord `demo-admin` (alleen in demomodus)
- Testbetaling: tijdens het afrekenen kies je "betaling geslaagd" of "mislukt"

## Testen

```bash
npm run typecheck
npm test                                              # unit tests
npm run build && npm start &
BASE_URL=http://localhost:3000 node scripts/e2e.mjs   # end-to-end (Chrome nodig, CHROME_PATH)
```

## Documentatie

- [docs/fase1-ontwerp.md](docs/fase1-ontwerp.md): aannames, merk en design system, customer journey, sitemap, architectuur, datamodel en de gebouwde onderdelen
- [docs/implementatieplan.md](docs/implementatieplan.md): testplan, stappen naar livegang, fase 2 en risico's

## Structuur

```
app/(shop)/      storefront-pagina's
app/admin/       beheeromgeving
app/api/         uploads, zoeken, prijsberekening, checkout, betalingen, productie-SVG, feed
components/      UI, Studio.tsx (ontwerpstudio), Checkout.tsx
lib/             datamodel (db.ts), catalogus, prijzen, validatie, rendering, orders, auth
tests/           unit tests
scripts/e2e.mjs  end-to-end rooktest
```

## Online testversie (Render)

1. Log in op [render.com](https://render.com) met GitHub en kies **New → Blueprint**.
2. Selecteer de repo `limolama-webshop`; Render leest `render.yaml` (Docker, regio Frankfurt, gratis plan).
3. Vul `ADMIN_PASSWORD` in (sterk wachtwoord) en `SITE_URL` (de URL die Render toont, bijv. `https://limolama-test.onrender.com`).
4. Na de deploy: open de URL. De testversie draait in demomodus (testbetalingen, `noindex`).

**Gratis plan:** geen blijvende opslag. Bestellingen en wijzigingen verdwijnen bij een herstart en de site slaapt na een kwartier zonder bezoek (eerste bezoek daarna duurt even). Wil je dat data bewaard blijft, zet dan `plan: starter`, voeg een `disk` met `mountPath: /data` toe en zet `DATA_DIR` op `/data`.

Andere hosts met een Docker-image en een blijvend volume (Railway, Fly.io) werken ook: zet `DATA_DIR` op het volume.
