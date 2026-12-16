import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getOrderByNumber, getOrderItems } from "@/lib/orders";
import { fontById } from "@/lib/design-assets";
import type { Design } from "@/lib/types";
import PrintButton from "@/components/PrintButton";

export default async function ProductionCard({ params }: { params: Promise<{ nr: string }> }) {
  await requireAdmin();
  const { nr } = await params;
  const o = getOrderByNumber(nr);
  if (!o) notFound();
  const items = getOrderItems(o.id);
  return (
    <div>
      <div className="no-print row" style={{ marginBottom: "var(--s4)" }}><PrintButton /></div>
      {items.map((i, n) => {
        const d = i.design ? (JSON.parse(i.design) as Design) : null;
        return (
          <article key={i.id} style={{ background: "white", border: "1px solid #ccc", borderRadius: 8, padding: 24, marginBottom: 24, pageBreakAfter: "always" }}>
            <div className="row" style={{ justifyContent: "space-between" }}><h1 style={{ fontSize: 22, margin: 0 }}>Productiekaart {o.number} · {n + 1}/{items.length}</h1><strong>{o.desired_date ? `Gewenst: ${o.desired_date}` : `Verzenden: ${o.expected_ship_date}`}</strong></div>
            <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 24, marginTop: 16 }}>
              <div style={{ border: "1px solid #eee", padding: 8 }} dangerouslySetInnerHTML={{ __html: i.preview_svg ?? "<p>Geen ontwerp</p>" }} />
              <table className="data"><tbody>
                <tr><th>Product</th><td>{i.product_name}</td></tr>
                <tr><th>Materiaal</th><td>{i.material_name}</td></tr>
                <tr><th>Afmetingen</th><td>{i.width_mm} × {i.height_mm} mm ({i.size_label})</td></tr>
                <tr><th>Aantal</th><td><strong>{i.qty}</strong></td></tr>
                <tr><th>Personalisatie</th><td>{d ? d.elements.map((e) => <div key={e.id}>{e.type === "text" ? `“${e.text}” · ${fontById(e.font).family} ${e.sizeMm} mm` : e.type === "icon" ? `Icoon ${e.icon} ${e.sizeMm} mm` : `${e.mode === "logo" ? "Logo" : "Foto"} ${e.widthMm}×${e.heightMm} mm`}</div>) : "—"}</td></tr>
                <tr><th>Ontwerpbestand</th><td>{o.number}-{i.id}-{i.product_slug}.svg</td></tr>
                <tr><th>Productienotities</th><td>{i.production_notes || "—"}</td></tr>
                <tr><th>Cadeau</th><td>{o.gift_wrap ? "Cadeauverpakking" : "—"}{o.gift_message ? ` · kaartje: “${o.gift_message}”` : ""}</td></tr>
              </tbody></table>
            </div>
            <p style={{ marginTop: 16, fontSize: 13 }}>☐ Eindcontrole maakbaarheid ☐ Materiaal gecontroleerd ☐ Proefgravure (indien nodig) ☐ Kwaliteitscontrole ☐ Verpakt</p>
          </article>
        );
      })}
    </div>
  );
}
