import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getOrderByNumber, getOrderEvents, getOrderItems } from "@/lib/orders";
import { updateOrderStatus, saveItemNotes } from "@/lib/admin-actions";
import { formatEuro } from "@/lib/pricing";
import { fontById } from "@/lib/design-assets";
import { ORDER_STATUSES, statusLabel, type Design } from "@/lib/types";

const ERR: Record<string, string> = { onbetaald: "Deze bestelling is nog niet betaald.", controle: "Bevestig eerst de handmatige eindcontrole op maakbaarheid." };

export default async function OrderDetail({ params, searchParams }: { params: Promise<{ nr: string }>; searchParams: Promise<{ ok?: string; fout?: string }> }) {
  await requireAdmin();
  const { nr } = await params;
  const sp = await searchParams;
  const o = getOrderByNumber(nr);
  if (!o) notFound();
  const items = getOrderItems(o.id);
  const events = getOrderEvents(o.id);
  return (
    <>
      <p><Link href="/admin/bestellingen">← Bestellingen</Link></p>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h1 style={{ margin: 0 }}>{o.number} {o.is_demo ? <span className="tag tag-demo">demo</span> : null}</h1>
        <Link className="btn btn-sm" href={`/admin/bestellingen/${o.number}/productiekaart`} target="_blank">Productiekaart(en) printen</Link>
      </div>
      {sp.ok && <p className="alert alert-success">Opgeslagen.</p>}
      {sp.fout && <p className="alert alert-error">{ERR[sp.fout] ?? "Er ging iets mis."}</p>}
      <div className="grid" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(280px,1fr)", alignItems: "start", marginTop: "var(--s4)" }}>
        <div className="stack">
          {items.map((i) => {
            const d = i.design ? (JSON.parse(i.design) as Design) : null;
            return (
              <section key={i.id} className="card">
                <div className="grid" style={{ gridTemplateColumns: "220px 1fr", gap: "var(--s4)" }}>
                  <div style={{ background: "var(--linen-2)", borderRadius: 8, padding: 10 }} dangerouslySetInnerHTML={{ __html: i.preview_svg ?? "" }} />
                  <div>
                    <h2 style={{ fontSize: "var(--fs-lg)", marginBottom: 4 }}>{i.qty}× {i.product_name}</h2>
                    <p className="muted" style={{ fontSize: "var(--fs-sm)" }}>{i.material_name} · {i.size_label} ({i.width_mm}×{i.height_mm} mm) · {formatEuro(i.unit_cents)} p/st{i.tier_pct ? ` · staffel ${i.tier_pct}%` : ""}</p>
                    {d && (
                      <table className="data"><tbody>
                        {d.elements.map((e) => (
                          <tr key={e.id}><td>{e.type === "text" ? <>Tekst: <strong>{e.text}</strong><br /><small>{fontById(e.font).family} · {e.sizeMm} mm</small></> : e.type === "icon" ? <>Icoon: {e.icon} · {e.sizeMm} mm</> : <>{e.mode === "logo" ? "Logo" : "Foto"} · {e.widthMm}×{e.heightMm} mm · {e.naturalW}×{e.naturalH}px · <a href={e.src} target="_blank">origineel</a></>}</td><td><small>x {e.x.toFixed(1)} · y {e.y.toFixed(1)} · {e.rotation}°</small></td></tr>
                        ))}
                      </tbody></table>
                    )}
                    {d && <a className="btn btn-sm btn-sage" style={{ marginTop: "var(--s3)" }} href={`/api/admin/orders/${o.number}/items/${i.id}/svg`}>Productiebestand (SVG, 1:1 mm)</a>}
                    <form action={saveItemNotes} style={{ marginTop: "var(--s3)" }}>
                      <input type="hidden" name="id" value={i.id} /><input type="hidden" name="nr" value={o.number} />
                      <label htmlFor={`n${i.id}`}>Productienotities</label>
                      <textarea id={`n${i.id}`} name="notes" defaultValue={i.production_notes} style={{ minHeight: 70 }} />
                      <button className="btn btn-sm btn-ghost" style={{ marginTop: 6 }}>Notitie opslaan</button>
                    </form>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
        <aside className="stack">
          <section className="card">
            <h2 style={{ fontSize: "var(--fs-lg)" }}>Status</h2>
            <p><span className={`status status-${o.status}`}>{statusLabel(o.status)}</span> · betaling: <strong>{o.payment_status}</strong></p>
            <form action={updateOrderStatus}>
              <input type="hidden" name="nr" value={o.number} />
              <div className="field"><label htmlFor="st">Nieuwe status</label><select id="st" name="status" defaultValue={o.status}>{ORDER_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></div>
              <div className="field"><label htmlFor="note">Notitie (intern)</label><input id="note" name="note" type="text" /></div>
              <label className="check" style={{ marginBottom: "var(--s3)" }}><input type="checkbox" name="checked" />Handmatige eindcontrole gedaan: past binnen gravuregebied, materiaal geschikt, spelling gecheckt.</label>
              <button className="btn btn-sm btn-block">Status bijwerken</button>
              <p className="hint">Klant krijgt automatisch een e-mail bij: wacht op goedkeuring, in productie, verzonden en geannuleerd.</p>
            </form>
          </section>
          <section className="card" style={{ fontSize: "var(--fs-sm)" }}>
            <h2 style={{ fontSize: "var(--fs-lg)" }}>Klant</h2>
            <p>{o.name}<br /><a href={`mailto:${o.email}`}>{o.email}</a>{o.phone && <><br />{o.phone}</>}</p>
            <p><strong>{o.shipping_method === "afhalen" ? "Afhalen" : "Bezorgen"}</strong>{o.shipping_method !== "afhalen" && <><br />{o.address.street}<br />{o.address.postcode} {o.address.city} ({o.address.country})</>}</p>
            {o.billing && <p><strong>Factuur:</strong> {o.billing.company}{o.billing.vatNumber && <><br />Btw: {o.billing.vatNumber}</>}{o.billing.reference && <><br />Ref: {o.billing.reference}</>}</p>}
            {o.gift_message && <p><strong>Cadeaubericht:</strong> {o.gift_message}</p>}
            {o.gift_wrap ? <p><strong>Cadeauverpakking</strong></p> : null}
            {o.desired_date && <p><strong>Gewenste leverdatum:</strong> {o.desired_date}</p>}
            <p><strong>Verwachte verzending:</strong> {o.expected_ship_date}</p>
            <table className="data"><tbody>
              <tr><td>Subtotaal</td><td>{formatEuro(o.subtotal_cents)}</td></tr>
              {o.discount_cents > 0 && <tr><td>Korting {o.discount_code}</td><td>−{formatEuro(o.discount_cents)}</td></tr>}
              {o.gift_wrap_cents > 0 && <tr><td>Cadeauverpakking</td><td>{formatEuro(o.gift_wrap_cents)}</td></tr>}
              <tr><td>Verzending</td><td>{formatEuro(o.shipping_cents)}</td></tr>
              <tr><td><strong>Totaal</strong></td><td><strong>{formatEuro(o.total_cents)}</strong></td></tr>
              <tr><td>btw</td><td>{formatEuro(o.vat_cents)}</td></tr>
            </tbody></table>
          </section>
          <section className="card" style={{ fontSize: "var(--fs-sm)" }}>
            <h2 style={{ fontSize: "var(--fs-lg)" }}>Historie</h2>
            <ul style={{ paddingLeft: "1em" }}>{events.map((e, n) => <li key={n}><strong>{statusLabel(e.status)}</strong>{e.note ? ` · ${e.note}` : ""}<br /><small className="muted">{new Date(e.at).toLocaleString("nl-NL")} · {e.actor}</small></li>)}</ul>
          </section>
        </aside>
      </div>
    </>
  );
}
