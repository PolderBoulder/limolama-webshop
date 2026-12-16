# Limolama · Fase 1 (MVP): ontwerp en onderbouwing

Dit document bundelt de opleveringen 1 t/m 9 uit de masterprompt. Opleveringen 6 t/m 9 zijn als werkende code gebouwd; hier staat de onderbouwing en waar je ze vindt.

## 0. Belangrijke aannames

| # | Aanname | Waarom / gevolg |
|---|---------|-----------------|
| A1 | De merknaam is **Limolama** (naar het domein limolama.nl). | Projectcontext noemt geen naam. De naam staat centraal in `components/Header.tsx`, `Footer.tsx`, metadata en e-mails en is eenvoudig te vervangen. |
| A2 | **Alle prijzen zijn demoprijzen.** | Er zijn geen bevestigde kostprijzen of marges. Elk product heeft de vlag `is_demo_price`; in productiemodus wordt een product met demoprijs niet verkocht. |
| A3 | Productvisuals zijn **gegenereerde, indicatieve SVG-weergaven** (houtnerf, leisteen, leer enz.). | Er zijn nog geen echte productfoto's. Er worden geen stockfoto's of foto's van apparatuur gebruikt. Vóór livegang vervangen of aanvullen met echte foto's (zie checklist in het dashboard). |
| A4 | Producten met **voedselcontact** (serveer-, borrel- en snijplank) zijn gemarkeerd als "validatie vereist". | In demomodus zichtbaar; in productiemodus geblokkeerd tot de beheerder de conformiteit heeft vastgelegd. Kinderproducten zijn als decoratie (geen speelgoed) gepositioneerd. |
| A5 | Bezorging alleen in **NL en BE**; prijzen in EUR, btw 21%. | Volgt de projectcontext (NL eerst). Datamodel en code zijn voorbereid op meer landen. |
| A6 | Betaalprovider: **Mollie** (gekoppeld, nog niet getest met echte sleutel). Daarnaast een demoprovider. | Mollie ondersteunt iDEAL/Wero, Bancontact, creditcard, Apple Pay, Google Pay en PayPal via één koppeling. Keuze definitief maken = strategische beslissing voor de eigenaar. |
| A7 | Geen klantaccounts in fase 1. | Prompt: geen verplichte registratie. Gastbestelling + "Mijn ontwerpen" lokaal op het apparaat + bestelling volgen met ordernummer en e-mail. Accounts in fase 2. |
| A8 | Juridische teksten zijn **concepten** met duidelijke markering. | Moeten vóór livegang inhoudelijk gecontroleerd worden. Bedrijfsgegevens (KvK, btw, adres) ontbreken nog. |
| A9 | Geen reviews, verkoopcijfers, awards, keurmerken of duurzaamheidsclaims. | Prompt. De reviewsectie verschijnt pas als er geverifieerde reviews zijn (fase 2). |

## 1. Merkidentiteit en design system

**Positionering:** een personal design studio, geen graveerwinkel. We verkopen het verhaal, niet de techniek. Belofte: *Persoonlijk gemaakt. Uniek voor jou.*

**Tone of voice:** warm, menselijk, kort. Schrijven vanuit de klant ("Typ een naam. Zie het direct."), geen jargon ("laser", machines) en geen overdreven claims.

**Visuele principes:** Scandinavisch minimalisme + editorial. Veel witruimte, één organische vorm (de "blob" in de hero en het logo-merkje), rustige animaties die uitgeschakeld worden bij `prefers-reduced-motion`.

**Tokens** (`app/globals.css`, bovenaan):

| Token | Waarde | Gebruik |
|-------|--------|---------|
| `--linen` | #F7F4EE | Achtergrond |
| `--sand` | #E5D7C5 | Vlakken, tegels |
| `--charcoal` | #252825 | Tekst, primaire knop |
| `--sage` / `--sage-dark` | #78846D / #56614D | Accent; donkere variant voor tekst (contrast AA) |
| `--terracotta` / `--terracotta-dark` | #C27552 / #9D5537 | Merkaccent; donkere variant voor knoppen en tekst (contrast AA) |

De opgegeven Sage en Terracotta halen op Linen geen 4,5:1 contrast voor kleine tekst. Daarom zijn er donkere varianten voor tekst en knoppen; de originele kleuren blijven voor vlakken en decoratie.

**Typografie:** Fraunces (display, met "soft"-as voor warmte) en DM Sans (tekst). De studio heeft zes lettertypen met per lettertype een minimale graveergrootte.

**Componenten:** knoppen (primair, accent, sage, ghost, light, klein), chips (keuze/filters), kaarten, producttegels, formulieren met foutstatus, accordeons, tijdlijn, samenvattingsblok, adminkaarten en KPI's. Allemaal in `globals.css`, zonder externe UI-bibliotheek.

## 2. Customer journey

1. **Inspiratie:** homepage (hero, categorieën, gelegenheden, favorieten, live mini-studio), inspiratiepagina, landingspagina's per zoekintentie.
2. **Ontdekken:** shop met filters op ontvanger, gelegenheid, prijs, producttype, materiaal, stijl en levertijd. Zoeken met autocomplete en synoniemen, suggesties bij nul resultaten. Cadeau-hulp met vier vragen.
3. **Product:** prijs incl. btw, materiaal- en maatkeuze met directe prijsupdate, live preview, verwachte verzenddatum, sticky bestelknop op mobiel.
4. **Personaliseren:** studio met templates, tekst, iconen, eigen foto/logo, slepen, uitlijnen, undo/redo, zoom en live controle. Fouten verschijnen met een oplossing.
5. **Winkelwagen:** ontwerp aanpassen, extra exemplaar met ander ontwerp, staffelkorting zichtbaar.
6. **Checkout (één pagina):** gegevens, zakelijke factuur (optioneel), bezorging, cadeau, visuele ontwerpcontrole met verplichte bevestiging, kortingscode, volledige prijs vóór betalen.
7. **Betalen:** provider; bij mislukken blijft de bestelling bewaard en kan de klant opnieuw betalen.
8. **Na de aankoop:** bevestigingsmail, bestelling volgen met tijdlijn, herroepingsknop, opnieuw bestellen via Mijn ontwerpen.
9. **Productie (beheer):** ontwerpcontrole, handmatige eindcontrole, productiekaart, SVG-bestand, statusmails.

## 3. Sitemap

Hoofdmenu (6): Shop · Cadeaus · Gelegenheden · Ontwerp zelf · Zakelijk · Inspiratie. Winkelwagen en zoeken staan in de header; overige pagina's in de footer.

```
/                         Home
/shop                     Shop (filters, zoeken, sorteren)
/shop/[product]           Productpagina
/cadeaus                  Cadeau-hulp + ontvangers
/cadeaus/resultaat        Uitkomst cadeau-hulp
/cadeaus/[intentie]       SEO-landingspagina's (5)
/gelegenheden(/[slug])    Gelegenheden (10)
/materialen               Materialen en onderhoud
/ontwerp(/[product])      Personalisatiestudio
/zakelijk                 B2B + offerteaanvraag (met namenlijst)
/inspiratie               Voorbeeldontwerpen
/over-ons  /veelgestelde-vragen  /contact
/winkelwagen  /afrekenen  /betalen/demo  /bestelling/bedankt
/bestelling-volgen  /mijn-ontwerpen  /mijn-account  /herroepen
/privacy  /algemene-voorwaarden  /verzending-en-retourneren
/admin/...                Beheer (zie §9)
/sitemap.xml  /robots.txt  /api/feed (Merchant Center)
```

## 4. Technische architectuur

| Laag | Keuze | Reden |
|------|-------|-------|
| Framework | Next.js 16 (App Router, React 19, TypeScript) | Bewezen, server-rendering voor SEO en snelheid, één codebase voor shop, API en beheer. |
| Database | SQLite (better-sqlite3), schema in `lib/db.ts` | Nul beheer voor de MVP en snel. Overstap naar PostgreSQL (bijv. met Drizzle) als er meerdere servers nodig zijn. De SQL is bewust eenvoudig gehouden. |
| Opslag uploads | Lokale map `data/uploads`, bestandsnamen = willekeurige id | Later naar S3-compatibele opslag. Type wordt op inhoud gecontroleerd; SVG geweigerd. |
| Betalen | Provider-abstractie in `lib/orders.ts`: `demo` en `mollie` | Webhook haalt de status zelf op bij Mollie en controleert het bedrag. |
| E-mail | Outbox-tabel + log | Fase 1. Koppel een e-maildienst (bijv. Postmark of Brevo) aan `queueEmail`. |
| Rendering | Eigen SVG-renderer (`lib/render.ts`) | Dezelfde code voor shopvisual, live preview, orderpreview en productiebestand. Zo zijn preview en productie altijd gelijk. |
| Beheer-auth | Wachtwoord + TOTP (MFA), HMAC-cookie (httpOnly, SameSite=strict), rate limiting, auditlog | Eén beheerder in fase 1; rollen in fase 2. |

**Server-side validatie:** de server rekent bij offerte en checkout alle prijzen opnieuw uit, valideert het ontwerp opnieuw (`validateDesign`), saneert de ontwerp-JSON, controleert voorraad, materiaal, maat en uploads. Clientprijzen worden genegeerd.

**Modi:** `APP_MODE=demo` (banner, noindex, demobetalingen, demoprijzen toegestaan) of `production` (blokkeert demoprijzen, niet-gevalideerde producten, demobetalingen; vereist MFA en een sessiegeheim).

**Internationalisering:** teksten zijn nu Nederlands in de componenten. Voorbereid: valuta via `Intl`, landen in checkout, verzendmethoden in instellingen. Bij meertaligheid (fase 3) teksten naar een berichtenbestand per taal en routes met taalprefix.

## 5. Productdatamodel

Tabellen (zie `lib/db.ts`):

- **materials**: naam, textuur (voor de visual), kleur en gravurekleur, dikte, onderhoud, `approved`, `can_cut`. Alleen goedgekeurde materialen zijn zichtbaar.
- **products**: naam, teksten, collectie, producttype, gelegenheden, ontvangers, stijlen, vorm, basisprijs, `is_demo_price`, status, productietijd, voorraad (`NULL` = op bestelling), max. tekens en elementen, onderhoud, beperkingen, validatievlaggen voor voedselcontact en kinderveiligheid, gewicht.
- **product_sizes**: afmeting, gravuregebied, toeslag.
- **product_materials**: welke materialen per product, met toeslag.
- **settings** (`pricing`): btw, inbegrepen elementen, toeslag per element en per afbeelding, cadeauverpakking, staffels, verzendmethoden.
- **discount_codes**, **orders**, **order_items** (met definitieve ontwerp-JSON en preview-SVG), **order_events**, **uploads**, **quote_requests**, **contact_messages**, **email_outbox**, **audit_log**.

**Prijsformule (per stuk):** basis + maattoeslag + materiaaltoeslag + (elementen boven het inbegrepen aantal × toeslag) + (afbeeldingen × toeslag). Regel = stukprijs × aantal × (1 − staffel%). Order = regels − korting + verzending + cadeauverpakking. Alles incl. btw; het btw-bedrag wordt eruit berekend.

**Publicatieregels** (`launchBlockers`): gepubliceerd, minstens één maat en goedgekeurd materiaal, past binnen 426 × 312 mm, gravuregebied binnen het product, validaties gedaan, geen demoprijs, voorraad > 0.

## 6. Homepage en storefront

`app/(shop)/page.tsx`, `shop/`, `shop/[slug]/`, componenten `ProductCard`, `ProductConfigurator`, `SearchBox`, `GiftFinder`. SEO: unieke titels en beschrijvingen, canonical, Product- en FAQ-structured data, sitemap, productfeed.

## 7. Product Personalization Studio

`components/Studio.tsx`: tekst, namen, datums, zes lettertypen, grootte, letterafstand, rotatie, slepen met snap naar het midden en naar andere elementen, centreren, 14 iconen, 5 templates, foto- en logo-upload (foto = grijstinten, logo = strak), materiaal- en maatwissel, undo/redo (Ctrl+Z/Y), zoom, hulplijnen, toetsenbordbediening (pijltjes, Delete), preview-modus, opslaan, dupliceren en direct bestellen. Validatie (`lib/validation.ts`): gravuregrenzen (met echte tekstmaten uit de browser), leesbaarheid per lettertype, minimale icoongrootte, beeldresolutie (px/mm), overlap, lege tekst, tekenlimiet, ongeldige bronnen en rechtenbevestiging.

## 8. Checkout en ordermanagement

`components/Checkout.tsx`, `lib/orders.ts`. Orderstatussen 1 t/m 10 uit de prompt, plus "Geannuleerd". Na betaling gaat een order automatisch naar "Ontwerpcontrole". "Gereed voor productie" kan pas na betaling en een afgevinkte handmatige eindcontrole. Klant krijgt mails bij betaling, wachten op goedkeuring, in productie, verzonden en geannuleerd.

## 9. Beheerdersomgeving

`/admin` (demo-wachtwoord `demo-admin`): dashboard met omzet, werkvoorraad en een livegang-checklist; bestellingen met filters; orderdetail met preview, ontwerpgegevens, productienotities, statusbeheer en historie; printbare productiekaart; productie-SVG op 1:1 mm (zwart = graveren, rood 0,1 mm = snijden); producten en prijzen; materialen; kortingscodes; prijs- en verzendinstellingen; klanten; offertes en contact; e-mail-outbox.

**Nog niet in fase 1** (bewust, tegen overengineering): contentbeheer via een CMS, marketingmodule, financiële export en meerdere beheerders met rollen. Zie het implementatieplan.
