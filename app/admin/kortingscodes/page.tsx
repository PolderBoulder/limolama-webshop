import { requireAdmin } from "@/lib/auth";
import { getDiscounts } from "@/lib/catalog";
import { saveDiscount, toggleDiscount } from "@/lib/admin-actions";
import { formatEuro } from "@/lib/pricing";

export const metadata = { title: "Kortingscodes" };

export default async function Discounts({ searchParams }: { searchParams: Promise<{ ok?: string; fout?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  return (
    <>
      <h1>Kortingscodes</h1>
      {sp.ok && <p className="alert alert-success">Opgeslagen.</p>}
      {sp.fout && <p className="alert alert-error">Vul een code in.</p>}
      <div className="card" style={{ padding: 0, overflowX: "auto", marginBottom: "var(--s5)" }}>
        <table className="data"><thead><tr><th>Code</th><th>Korting</th><th>Vanaf</th><th>Gebruikt</th><th>Status</th><th></th></tr></thead>
          <tbody>{getDiscounts().map((d) => (
            <tr key={d.code}><td><strong>{d.code}</strong></td><td>{d.type === "pct" ? `${d.value}%` : formatEuro(d.value)}</td><td>{formatEuro(d.minOrderCents)}</td><td>{d.used}{d.maxUses != null ? ` / ${d.maxUses}` : ""}</td><td>{d.active ? "actief" : "uit"}</td>
              <td><form action={toggleDiscount}><input type="hidden" name="code" value={d.code} /><button className="btn btn-sm btn-ghost">{d.active ? "Uitzetten" : "Activeren"}</button></form></td></tr>
          ))}</tbody></table>
      </div>
      <form action={saveDiscount} className="card" style={{ maxWidth: 560 }}>
        <h2 style={{ fontSize: "var(--fs-lg)" }}>Code toevoegen of wijzigen</h2>
        <div className="field-row">
          <div className="field"><label htmlFor="code">Code</label><input id="code" name="code" type="text" required /></div>
          <div className="field"><label htmlFor="type">Type</label><select id="type" name="type"><option value="pct">Percentage</option><option value="fixed">Vast bedrag (€)</option></select></div>
        </div>
        <div className="field-row">
          <div className="field"><label htmlFor="value">Waarde</label><input id="value" name="value" type="number" step="0.01" min="0" required /></div>
          <div className="field"><label htmlFor="min">Minimaal orderbedrag (€)</label><input id="min" name="min_order" type="number" step="0.01" min="0" defaultValue="0" /></div>
        </div>
        <div className="field"><label htmlFor="max">Max. aantal keer (leeg = onbeperkt)</label><input id="max" name="max_uses" type="number" min="1" /></div>
        <button className="btn">Opslaan</button>
      </form>
    </>
  );
}
