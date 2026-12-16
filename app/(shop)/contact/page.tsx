import type { Metadata } from "next";
import { submitContact } from "@/lib/forms";

export const metadata: Metadata = { title: "Contact", description: "Vraag over je bestelling of een idee? Stuur ons een bericht.", alternates: { canonical: "/contact" } };

export default async function Contact({ searchParams }: { searchParams: Promise<{ verzonden?: string; fout?: string; order?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="container section">
      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <div>
          <h1 style={{ fontSize: "var(--fs-2xl)" }}>Contact</h1>
          <p className="lead">Een vraag, een idee of iets wat niet klopt? We reageren binnen twee werkdagen.</p>
          <div className="concept-note">Bedrijfsgegevens (adres, KvK, btw-nummer, telefoon) worden hier getoond zodra ze bekend zijn. Verplicht vóór livegang.</div>
        </div>
        <form action={submitContact} className="card">
          {sp.verzonden && <p className="alert alert-success" role="status">Dankjewel! We hebben je bericht ontvangen.</p>}
          {sp.fout && <p className="alert alert-error" role="alert">Vul je naam, een geldig e-mailadres en je bericht in.</p>}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="sr-only" aria-hidden="true" />
          <div className="field"><label htmlFor="c-name">Naam</label><input id="c-name" name="name" type="text" required autoComplete="name" /></div>
          <div className="field"><label htmlFor="c-email">E-mail</label><input id="c-email" name="email" type="email" required autoComplete="email" /></div>
          <div className="field"><label htmlFor="c-order">Ordernummer <span className="muted" style={{ fontWeight: 400 }}>(als het over een bestelling gaat)</span></label><input id="c-order" name="order" type="text" defaultValue={sp.order} /></div>
          <div className="field"><label htmlFor="c-msg">Bericht</label><textarea id="c-msg" name="message" required minLength={5} /></div>
          <button className="btn" type="submit">Versturen</button>
          <p className="hint" style={{ marginTop: "var(--s3)" }}>We gebruiken je gegevens alleen om je vraag te beantwoorden.</p>
        </form>
      </div>
    </div>
  );
}
