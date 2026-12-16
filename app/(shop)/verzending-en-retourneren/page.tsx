import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/catalog";
import { formatEuro } from "@/lib/pricing";

export const metadata: Metadata = { title: "Verzending en retourneren", alternates: { canonical: "/verzending-en-retourneren" } };

export default function Verzending() {
  const s = getSettings();
  return (
    <div className="container section prose">
      <h1 style={{ fontSize: "var(--fs-2xl)" }}>Verzending en retourneren</h1>
      <h2>Bezorgopties</h2>
      <table className="data"><tbody>{s.shippingMethods.map((m) => <tr key={m.id}><td><strong>{m.label}</strong><br /><span className="muted">{m.description}</span></td><td>{m.priceCents ? formatEuro(m.priceCents) : "Gratis"}{m.freeFromCents != null ? ` · gratis vanaf ${formatEuro(m.freeFromCents)}` : ""}</td></tr>)}</tbody></table>
      <p>We bezorgen in Nederland en België. Elk product maken we op bestelling; de productietijd staat bij het product. Na verzending ontvang je een track &amp; trace-code.</p>
      <h2>Retourneren</h2>
      <ul>
        <li><strong>Gepersonaliseerde producten</strong> zijn speciaal voor jou gemaakt en kun je niet retourneren.</li>
        <li><strong>Producten zonder personalisatie</strong> kun je binnen 14 dagen na ontvangst herroepen via <Link href="/herroepen">het online formulier</Link>. Daarna heb je 14 dagen om het product terug te sturen. De retourkosten zijn voor jou, tenzij anders vermeld.</li>
        <li><strong>Iets mis of beschadigd?</strong> Stuur binnen 14 dagen een foto via <Link href="/contact">de contactpagina</Link>. We maken het opnieuw of betalen je terug.</li>
      </ul>
      <p className="concept-note">Laat retourvoorwaarden en termijnen vóór livegang juridisch controleren.</p>
    </div>
  );
}
