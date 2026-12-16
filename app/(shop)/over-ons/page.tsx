import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Over ons", description: "Limolama is een personal design studio. We maken persoonlijke verhalen tastbaar.", alternates: { canonical: "/over-ons" } };

export default function OverOns() {
  return (
    <div className="container section">
      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <div><span className="eyebrow">Over ons</span><h1 style={{ fontSize: "var(--fs-2xl)" }}>We maken persoonlijke verhalen tastbaar</h1></div>
        <div className="prose">
          <p className="lead">Een naam, een datum, een zin die alleen jullie begrijpen. Daar begint elk product dat we maken.</p>
          <p>Limolama is een kleine designstudio in Nederland. We geloven dat een persoonlijk product meer betekent dan iets uit de massa. Daarom maken we alles op bestelling, met aandacht voor materiaal, ontwerp en afwerking.</p>
          <p>Personaliseren moet leuk zijn, niet ingewikkeld. Met onze ontwerpstudio zie je direct hoe jouw idee eruitziet. Voordat we iets maken, kijken we nog een keer met eigen ogen of alles klopt.</p>
          <h2>Waar we voor staan</h2>
          <ul>
            <li><strong>Persoonlijk:</strong> ieder product kan een eigen verhaal vertellen.</li>
            <li><strong>Eenvoudig:</strong> ontwerpen en bestellen zonder gedoe of account.</li>
            <li><strong>Vakmanschap:</strong> we werken alleen met materialen die we zelf hebben getest.</li>
            <li><strong>Bewust:</strong> we maken op bestelling, zodat er geen onnodige voorraad ontstaat.</li>
          </ul>
          <p className="concept-note">Concepttekst. Vul aan met het echte verhaal en een foto van de makers voordat de site live gaat.</p>
          <Link href="/ontwerp" className="btn">Begin met ontwerpen</Link>
        </div>
      </div>
    </div>
  );
}
