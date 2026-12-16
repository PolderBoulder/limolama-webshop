import { requireAdmin } from "@/lib/auth";
import { getMaterials } from "@/lib/catalog";
import { toggleMaterial } from "@/lib/admin-actions";

export const metadata = { title: "Materialen" };

export default async function Materials() {
  await requireAdmin();
  const mats = getMaterials(true);
  return (
    <>
      <h1>Materialen</h1>
      <p className="muted" style={{ fontSize: "var(--fs-sm)" }}>Alleen goedgekeurde (geteste) materialen zijn zichtbaar en bestelbaar. Niet aanbieden: transparant acryl, onbehandeld glas, sterk spiegelende metalen, pvc, vinyl en onbekende kunststoffen.</p>
      <div className="card" style={{ padding: 0, overflowX: "auto" }}>
        <table className="data">
          <thead><tr><th>Materiaal</th><th>Kleur / gravure</th><th>Dikte</th><th>Bewerking</th><th>Status</th><th></th></tr></thead>
          <tbody>{mats.map((m) => (
            <tr key={m.slug}>
              <td><strong>{m.name}</strong><br /><small className="muted">{m.description}</small></td>
              <td><span className="row"><span className="swatch" style={{ background: m.colorHex }} /><span className="swatch" style={{ background: m.engraveHex }} /></span></td>
              <td>{m.thicknessMm} mm</td>
              <td>Graveren{m.canCut ? " + snijden" : ""}</td>
              <td>{m.approved ? "✅ goedgekeurd" : "⛔ niet actief"}</td>
              <td><form action={toggleMaterial}><input type="hidden" name="slug" value={m.slug} /><button className="btn btn-sm btn-ghost">{m.approved ? "Deactiveren" : "Goedkeuren"}</button></form></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
