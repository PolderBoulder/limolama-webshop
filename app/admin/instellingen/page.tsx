import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/catalog";
import { updateSettings } from "@/lib/admin-actions";

export const metadata = { title: "Prijzen & verzending" };

export default async function Settings({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  await requireAdmin();
  const { ok } = await searchParams;
  const s = getSettings();
  const eur = (c: number | null) => (c == null ? "" : (c / 100).toFixed(2));
  return (
    <>
      <h1>Prijzen &amp; verzending</h1>
      {ok && <p className="alert alert-success">Opgeslagen. Nieuwe prijzen gelden direct voor nieuwe bestellingen.</p>}
      <form action={updateSettings} className="grid grid-2" style={{ alignItems: "start" }}>
        <section className="card">
          <h2 style={{ fontSize: "var(--fs-lg)" }}>Personalisatie en extra&apos;s</h2>
          <div className="field"><label htmlFor="ie">Elementen inbegrepen in basisprijs</label><input id="ie" name="includedElements" type="number" min={0} defaultValue={s.includedElements} /></div>
          <div className="field"><label htmlFor="ee">Toeslag per extra element (€)</label><input id="ee" name="extraElement" type="number" step="0.01" defaultValue={eur(s.extraElementCents)} /></div>
          <div className="field"><label htmlFor="iu">Toeslag eigen afbeelding/logo (€)</label><input id="iu" name="imageUpload" type="number" step="0.01" defaultValue={eur(s.imageUploadCents)} /></div>
          <div className="field"><label htmlFor="gw">Cadeauverpakking (€)</label><input id="gw" name="giftWrap" type="number" step="0.01" defaultValue={eur(s.giftWrapCents)} /></div>
          <h3>Staffelkortingen</h3>
          {[0, 1, 2].map((i) => (
            <div className="field-row" key={i}>
              <div className="field"><label htmlFor={`tq${i}`}>Vanaf aantal</label><input id={`tq${i}`} name={`tierQty${i + 1}`} type="number" min={0} defaultValue={s.tiers[i]?.minQty ?? ""} /></div>
              <div className="field"><label htmlFor={`tp${i}`}>Korting %</label><input id={`tp${i}`} name={`tierPct${i + 1}`} type="number" min={0} max={90} defaultValue={s.tiers[i]?.pct ?? ""} /></div>
            </div>
          ))}
        </section>
        <section className="card">
          <h2 style={{ fontSize: "var(--fs-lg)" }}>Verzending</h2>
          {s.shippingMethods.map((m) => (
            <fieldset key={m.id} className="option-group">
              <legend>{m.label}</legend>
              <div className="field-row">
                <div className="field"><label htmlFor={`sp${m.id}`}>Prijs (€)</label><input id={`sp${m.id}`} name={`ship_${m.id}_price`} type="number" step="0.01" defaultValue={eur(m.priceCents)} /></div>
                <div className="field"><label htmlFor={`sf${m.id}`}>Gratis vanaf (€, leeg = nooit)</label><input id={`sf${m.id}`} name={`ship_${m.id}_free`} type="number" step="0.01" defaultValue={eur(m.freeFromCents)} /></div>
              </div>
            </fieldset>
          ))}
          <p className="hint">Btw-tarief: {Math.round(s.vatRate * 100)}% (alle prijzen incl. btw).</p>
        </section>
        <div><button className="btn">Opslaan</button></div>
      </form>
    </>
  );
}
