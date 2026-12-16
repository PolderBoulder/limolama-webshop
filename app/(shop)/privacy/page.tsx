import type { Metadata } from "next";
import { UNUSED_UPLOAD_RETENTION_DAYS } from "@/lib/uploads";

export const metadata: Metadata = { title: "Privacyverklaring", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <div className="container section prose">
      <h1 style={{ fontSize: "var(--fs-2xl)" }}>Privacyverklaring</h1>
      <p className="concept-note">Concept. Laat deze tekst vóór livegang juridisch controleren en vul de bedrijfsgegevens aan.</p>
      <p>Limolama [rechtsvorm, adres, KvK-nummer, contact-e-mail] is verantwoordelijk voor de verwerking van je persoonsgegevens zoals beschreven in deze verklaring.</p>
      <h2>Welke gegevens we verwerken en waarom</h2>
      <ul>
        <li><strong>Bestellen:</strong> naam, e-mailadres, (optioneel) telefoonnummer, bezorgadres, bestelde producten en je ontwerp. Grondslag: uitvoering van de overeenkomst.</li>
        <li><strong>Zakelijke facturatie:</strong> bedrijfsnaam, btw-nummer en referentie. Grondslag: overeenkomst en wettelijke plicht (fiscale bewaarplicht van 7 jaar voor facturen).</li>
        <li><strong>Geüploade afbeeldingen:</strong> alleen gebruikt om jouw product te maken. Uploads die niet bij een bestelling horen, verwijderen we automatisch na {UNUSED_UPLOAD_RETENTION_DAYS} dagen. Afbeeldingen bij een bestelling bewaren we [termijn vaststellen, bijv. 6 maanden na levering] voor eventuele klachten en nabestellingen.</li>
        <li><strong>Contact en offertes:</strong> de gegevens die je invult, om je vraag te beantwoorden.</li>
        <li><strong>Nieuwsbrief:</strong> alleen met je uitdrukkelijke toestemming. Afmelden kan altijd.</li>
      </ul>
      <h2>Betalingen</h2>
      <p>Betalingen lopen via onze betaalprovider [naam]. Wij ontvangen of bewaren geen kaart- of bankgegevens.</p>
      <h2>Cookies en lokale opslag</h2>
      <p>We gebruiken geen tracking- of advertentiecookies. Je winkelwagen en opgeslagen ontwerpen bewaren we in de lokale opslag van je eigen browser; die verlaten je apparaat niet tot je bestelt. Beheerders gebruiken een functionele inlogcookie. Komt er later analyse of marketing bij, dan vragen we eerst toestemming.</p>
      <h2>Delen met anderen</h2>
      <p>Alleen met partijen die nodig zijn voor je bestelling: betaalprovider, bezorgdienst, hosting en e-maildienst. Met hen hebben we verwerkersafspraken.</p>
      <h2>Jouw rechten</h2>
      <p>Je mag je gegevens inzien, laten corrigeren of verwijderen, bezwaar maken en je gegevens laten overdragen. Stuur een bericht via de contactpagina. Je kunt ook een klacht indienen bij de Autoriteit Persoonsgegevens.</p>
    </div>
  );
}
