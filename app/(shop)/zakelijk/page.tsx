import type { Metadata } from "next";
import Link from "next/link";
import { filterProducts, getMaterials, getSettings } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import { submitQuote } from "@/lib/forms";
import NamesCsv from "@/components/NamesCsv";

export const metadata: Metadata = { title: "Zakelijk: relatiegeschenken en bordjes met logo", description: "Relatiegeschenken, logoborden, naamplaatjes en awards. Ook in kleine series, met staffelkorting en digitale ontwerpgoedkeuring.", alternates: { canonical: "/zakelijk" } };

export default async function Zakelijk({ searchParams }: { searchParams: Promise<{ verzonden?: string; fout?: string }> }) {
  const sp = await searchParams;
  const s = getSettings();
  return (
    <div className="container">
      <div className="page-head"><span className="eyebrow">Zakelijk</span><h1>Persoonlijk, ook in grotere aantallen</h1><p className="lead">Relatiegeschenken, bordjes en awards met jullie logo of de naam van iedere ontvanger. Wij denken mee over ontwerp, materiaal en planning.</p></div>
      <div className="grid grid-3" style={{ marginBottom: "var(--s7)" }}>
        <div className="card"><h2 style={{ fontSize: "var(--fs-lg)" }}>Staffelkorting</h2><table className="data"><tbody>{s.tiers.map((t) => <tr key={t.minQty}><td>Vanaf {t.minQty} stuks</td><td>{t.pct}% korting</td></tr>)}</tbody></table><p className="hint">Automatisch verrekend in de winkelwagen.</p></div>
        <div className="card"><h2 style={{ fontSize: "var(--fs-lg)" }}>Per ontvanger een naam</h2><p style={{ fontSize: "var(--fs-sm)" }}>Upload een lijst met namen (CSV of gewoon onder elkaar). Wij maken voor iedereen een eigen versie en sturen je eerst een digitale proef ter goedkeuring.</p></div>
        <div className="card"><h2 style={{ fontSize: "var(--fs-lg)" }}>Factuur en herhaalorders</h2><p style={{ fontSize: "var(--fs-sm)" }}>Bestel op bedrijfsnaam met btw-nummer en referentie. Een vaste contactpersoon helpt bij herhaalbestellingen.</p></div>
      </div>
      <div className="section-head"><h2 style={{ fontSize: "var(--fs-xl)" }}>Direct online te bestellen</h2><Link href="/shop?collectie=zakelijk" className="link-arrow">Alle zakelijke producten</Link></div>
      <div className="grid grid-4">{filterProducts({ collectie: "zakelijk" }).map((p) => <ProductCard key={p.slug} product={p} materials={getMaterials()} />)}</div>
      <section id="offerte" className="section">
        <div className="grid grid-2" style={{ alignItems: "start" }}>
          <div><h2>Offerte aanvragen</h2><p className="lead">Vertel wat je zoekt. Je krijgt binnen twee werkdagen een voorstel met ontwerp en prijs.</p></div>
          <form action={submitQuote} className="card">
            {sp.verzonden && <p className="alert alert-success" role="status">Dankjewel! We hebben je aanvraag ontvangen en reageren binnen twee werkdagen.</p>}
            {sp.fout && <p className="alert alert-error" role="alert">Vul bedrijfsnaam, naam en een geldig e-mailadres in.</p>}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="sr-only" aria-hidden="true" />
            <div className="field-row">
              <div className="field"><label htmlFor="q-company">Bedrijf of organisatie</label><input id="q-company" name="company" type="text" required autoComplete="organization" /></div>
              <div className="field"><label htmlFor="q-name">Contactpersoon</label><input id="q-name" name="name" type="text" required autoComplete="name" /></div>
            </div>
            <div className="field-row">
              <div className="field"><label htmlFor="q-email">E-mail</label><input id="q-email" name="email" type="email" required autoComplete="email" /></div>
              <div className="field"><label htmlFor="q-phone">Telefoon</label><input id="q-phone" name="phone" type="tel" autoComplete="tel" /></div>
            </div>
            <div className="field-row">
              <div className="field"><label htmlFor="q-product">Product of idee</label><input id="q-product" name="product" type="text" placeholder="Bijv. borrelplank met logo" /></div>
              <div className="field"><label htmlFor="q-qty">Aantal</label><input id="q-qty" name="quantity" type="number" min={1} /></div>
            </div>
            <div className="field"><label htmlFor="q-deadline">Gewenste leverdatum</label><input id="q-deadline" name="deadline" type="date" /></div>
            <div className="field"><label htmlFor="q-msg">Toelichting</label><textarea id="q-msg" name="message" /></div>
            <NamesCsv />
            <p className="hint">Logo meesturen? Dat kan na ons eerste contact via een beveiligde link, of upload het direct in de ontwerpstudio bij een product.</p>
            <button className="btn" type="submit">Aanvraag versturen</button>
          </form>
        </div>
      </section>
    </div>
  );
}
