import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Mijn account", robots: { index: false } };

export default function Account() {
  return (
    <div className="container section" style={{ maxWidth: 760 }}>
      <h1 style={{ fontSize: "var(--fs-2xl)" }}>Mijn account</h1>
      <p className="lead">Bij Limolama heb je geen account nodig. Alles wat je nodig hebt, staat hieronder.</p>
      <div className="grid grid-2">
        <Link href="/bestelling-volgen" className="card" style={{ textDecoration: "none" }}><h2 style={{ fontSize: "var(--fs-lg)" }}>Bestelling volgen</h2><p className="muted" style={{ fontSize: "var(--fs-sm)" }}>Met je ordernummer en e-mailadres.</p></Link>
        <Link href="/mijn-ontwerpen" className="card" style={{ textDecoration: "none" }}><h2 style={{ fontSize: "var(--fs-lg)" }}>Mijn ontwerpen</h2><p className="muted" style={{ fontSize: "var(--fs-sm)" }}>Bewaarde ontwerpen op dit apparaat, klaar om opnieuw te bestellen.</p></Link>
        <Link href="/herroepen" className="card" style={{ textDecoration: "none" }}><h2 style={{ fontSize: "var(--fs-lg)" }}>Overeenkomst herroepen</h2><p className="muted" style={{ fontSize: "var(--fs-sm)" }}>Voor producten zonder personalisatie.</p></Link>
        <Link href="/contact" className="card" style={{ textDecoration: "none" }}><h2 style={{ fontSize: "var(--fs-lg)" }}>Gegevens inzien of verwijderen</h2><p className="muted" style={{ fontSize: "var(--fs-sm)" }}>Stuur ons een bericht; we reageren binnen twee werkdagen.</p></Link>
      </div>
      <p className="hint" style={{ marginTop: "var(--s5)" }}>Accounts met bestelgeschiedenis en ontwerpen op al je apparaten komen in een volgende fase.</p>
    </div>
  );
}
