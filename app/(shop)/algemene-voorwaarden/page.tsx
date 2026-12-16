import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Algemene voorwaarden", alternates: { canonical: "/algemene-voorwaarden" } };

export default function Voorwaarden() {
  return (
    <div className="container section prose">
      <h1 style={{ fontSize: "var(--fs-2xl)" }}>Algemene voorwaarden</h1>
      <p className="concept-note">Concept met de belangrijkste afspraken. Laat de definitieve voorwaarden vóór livegang juridisch opstellen of controleren (bijvoorbeeld op basis van de voorwaarden van een brancheorganisatie).</p>
      <h2>1. Wie we zijn</h2><p>Limolama, [adres, KvK-nummer, btw-nummer, e-mail, telefoon].</p>
      <h2>2. Aanbod en prijzen</h2><p>Alle prijzen zijn in euro&apos;s en inclusief btw. Verzendkosten en eventuele toeslagen zie je vóór het betalen. Kennelijke vergissingen in het aanbod binden ons niet.</p>
      <h2>3. Totstandkoming</h2><p>De overeenkomst komt tot stand als je de bestelling afrondt met de knop &lsquo;Bestellen en betalen&rsquo;. Je ontvangt direct een bevestiging per e-mail.</p>
      <h2>4. Jouw ontwerp</h2><p>Je bent zelf verantwoordelijk voor de inhoud van je ontwerp, zoals spelling, namen en datums. Je verklaart dat je de rechten hebt op geüploade afbeeldingen en logo&apos;s. We mogen ontwerpen weigeren die onrechtmatig, aanstootgevend of technisch niet uitvoerbaar zijn; je krijgt dan je geld terug.</p>
      <h2>5. Natuurlijke materialen</h2><p>De preview is indicatief. Kleine verschillen in kleur, nerf en structuur zijn eigen aan natuurlijke materialen en geen reden voor reclamatie.</p>
      <h2>6. Levering</h2><p>Genoemde levertijden zijn verwachtingen. Bij overschrijding van meer dan 30 dagen mag je de overeenkomst kosteloos ontbinden.</p>
      <h2>7. Herroepingsrecht</h2><p>Voor producten zonder personalisatie heb je 14 dagen bedenktijd na ontvangst. Producten die volgens jouw specificaties zijn gemaakt, zijn uitgesloten van het herroepingsrecht (art. 6:230p sub f BW). Herroepen kan online via <Link href="/herroepen">deze pagina</Link>.</p>
      <h2>8. Garantie en klachten</h2><p>Je hebt recht op een product dat aan de overeenkomst voldoet. Meld gebreken binnen bekwame tijd via de contactpagina, bij voorkeur met foto. We lossen het op met herstel, vervanging of terugbetaling.</p>
      <h2>9. Toepasselijk recht</h2><p>Nederlands recht is van toepassing. Je kunt een geschil ook voorleggen aan de bevoegde geschillencommissie of via het ODR-platform van de EU.</p>
    </div>
  );
}
