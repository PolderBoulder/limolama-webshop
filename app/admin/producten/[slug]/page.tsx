import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getProduct, launchBlockers, MAX_WORK_AREA } from "@/lib/catalog";
import { updateProduct } from "@/lib/admin-actions";

export default async function EditProduct({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ ok?: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  const { ok } = await searchParams;
  const p = getProduct(slug, true);
  if (!p) notFound();
  const mats = db().prepare("SELECT m.id, m.name, pm.price_delta_cents d FROM product_materials pm JOIN materials m ON m.id = pm.material_id WHERE pm.product_id = ? ORDER BY pm.sort").all(p.id) as { id: number; name: string; d: number }[];
  const eur = (c: number) => (c / 100).toFixed(2);
  const blockers = launchBlockers(p);
  return (
    <>
      <p><Link href="/admin/producten">← Producten</Link></p>
      <h1>{p.name}</h1>
      {ok && <p className="alert alert-success">Opgeslagen.</p>}
      {blockers.length > 0 && <p className="alert alert-info"><strong>Open punten:</strong> {blockers.join(" · ")}</p>}
      <form action={updateProduct} className="grid grid-2" style={{ alignItems: "start" }}>
        <input type="hidden" name="slug" value={p.slug} />
        <section className="card">
          <h2 style={{ fontSize: "var(--fs-lg)" }}>Content</h2>
          <div className="field"><label htmlFor="name">Naam</label><input id="name" name="name" type="text" defaultValue={p.name} required /></div>
          <div className="field"><label htmlFor="short">Korte omschrijving</label><input id="short" name="short" type="text" defaultValue={p.short} /></div>
          <div className="field"><label htmlFor="desc">Omschrijving</label><textarea id="desc" name="description" defaultValue={p.description} /></div>
          <div className="field"><label htmlFor="care">Onderhoud (leeg = van materiaal)</label><textarea id="care" name="care" defaultValue={p.care} style={{ minHeight: 70 }} /></div>
          <div className="field"><label htmlFor="restr">Beperkingen / goed om te weten</label><textarea id="restr" name="restrictions" defaultValue={p.restrictions} style={{ minHeight: 70 }} /></div>
          <div className="field"><label htmlFor="status">Status</label><select id="status" name="status" defaultValue={p.status}><option value="draft">Concept</option><option value="published">Gepubliceerd</option><option value="archived">Gearchiveerd</option></select></div>
          <label className="check"><input type="checkbox" name="featured" defaultChecked={p.featured} />Uitgelicht op homepage</label>
        </section>
        <section className="card">
          <h2 style={{ fontSize: "var(--fs-lg)" }}>Prijs (incl. btw)</h2>
          <div className="field"><label htmlFor="price">Basisprijs (€)</label><input id="price" name="price" type="number" step="0.01" min="0" defaultValue={eur(p.basePriceCents)} /></div>
          <label className="check" style={{ marginBottom: "var(--s4)" }}><input type="checkbox" name="is_demo_price" defaultChecked={p.isDemoPrice} />Demoprijs (nog niet bevestigd, blokkeert verkoop in productie)</label>
          <h3>Toeslag per afmeting (€)</h3>
          {p.sizes.map((s) => <div className="field" key={s.id}><label htmlFor={`s${s.id}`}>{s.label} · {s.widthMm}×{s.heightMm} mm · gravure {s.engraveWmm}×{s.engraveHmm} mm</label><input id={`s${s.id}`} name={`size_delta_${s.id}`} type="number" step="0.01" defaultValue={eur(s.priceDeltaCents)} /></div>)}
          <h3>Toeslag per materiaal (€)</h3>
          {mats.map((m) => <div className="field" key={m.id}><label htmlFor={`m${m.id}`}>{m.name}</label><input id={`m${m.id}`} name={`mat_delta_${m.id}`} type="number" step="0.01" defaultValue={eur(m.d)} /></div>)}
          <h2 style={{ fontSize: "var(--fs-lg)", marginTop: "var(--s5)" }}>Productie</h2>
          <div className="field-row">
            <div className="field"><label htmlFor="pd">Productietijd (werkdagen)</label><input id="pd" name="production_days" type="number" min={1} defaultValue={p.productionDays} /></div>
            <div className="field"><label htmlFor="stock">Voorraad (leeg = op bestelling)</label><input id="stock" name="stock" type="number" min={0} defaultValue={p.stock ?? ""} /></div>
          </div>
          <div className="field-row">
            <div className="field"><label htmlFor="mc">Max. tekens</label><input id="mc" name="max_chars" type="number" min={1} defaultValue={p.maxChars} /></div>
            <div className="field"><label htmlFor="me">Max. elementen</label><input id="me" name="max_elements" type="number" min={1} max={12} defaultValue={p.maxElements} /></div>
          </div>
          <p className="hint">Maximale bewerkingsruimte: {MAX_WORK_AREA.w} × {MAX_WORK_AREA.h} mm.</p>
          {p.requiresFoodContact && <label className="check"><input type="checkbox" name="food_ok" defaultChecked={p.foodContactValidated} />Geschiktheid voor voedselcontact is vastgesteld en gedocumenteerd</label>}
          {p.requiresChildSafety && <label className="check"><input type="checkbox" name="child_ok" defaultChecked={p.childSafetyValidated} />Kinderveiligheid is vastgesteld en gedocumenteerd</label>}
        </section>
        <div><button className="btn">Opslaan</button></div>
      </form>
    </>
  );
}
