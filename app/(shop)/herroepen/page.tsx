import type { Metadata } from "next";
import Link from "next/link";
import { submitWithdrawal } from "@/lib/forms";

export const metadata: Metadata = { title: "Overeenkomst herroepen", description: "Herroep je aankoop online binnen de bedenktijd." };

export default async function Herroepen({ searchParams }: { searchParams: Promise<{ fout?: string; ontvangen?: string; nr?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="container section" style={{ maxWidth: 680 }}>
      <h1 style={{ fontSize: "var(--fs-2xl)" }}>Overeenkomst herroepen</h1>
      <p>Voor producten <strong>zonder</strong> personalisatie heb je 14 dagen bedenktijd na ontvangst. Producten die volgens jouw ontwerp zijn gemaakt, vallen niet onder het herroepingsrecht. Is er iets mis met je product? <Link href="/contact">Laat het ons weten</Link>, dan lossen we het op.</p>
      {sp.ontvangen ? (
        <p className="alert alert-success" role="status">Je herroeping is ontvangen. Je krijgt direct een bevestiging per e-mail met datum en tijd.</p>
      ) : (
        <form action={submitWithdrawal} className="card">
          {sp.fout && <p className="alert alert-error" role="alert">We konden de bestelling niet vinden. Controleer ordernummer en e-mailadres.</p>}
          <div className="field-row">
            <div className="field"><label htmlFor="nr">Ordernummer</label><input id="nr" name="nr" type="text" required defaultValue={sp.nr} /></div>
            <div className="field"><label htmlFor="email">E-mailadres van de bestelling</label><input id="email" name="email" type="email" required /></div>
          </div>
          <div className="field"><label htmlFor="name">Je naam</label><input id="name" name="name" type="text" required /></div>
          <div className="field"><label htmlFor="which">Welke producten wil je herroepen? <span className="muted" style={{ fontWeight: 400 }}>(leeg = hele bestelling)</span></label><textarea id="which" name="which" maxLength={1000} /></div>
          <button className="btn" type="submit">Herroeping bevestigen</button>
        </form>
      )}
    </div>
  );
}
