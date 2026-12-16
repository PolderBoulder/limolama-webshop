import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderByNumber, getOrderItems } from "@/lib/orders";
import { safeEqual } from "@/lib/auth";
import { formatEuro } from "@/lib/pricing";
import { formatDate } from "@/lib/catalog";
import { ClearCartOnce, RetryPayment } from "@/components/OrderClient";

export const dynamic = "force-dynamic";
export const metadata = { title: "Je bestelling", robots: { index: false } };

export default async function Thanks({ searchParams }: { searchParams: Promise<{ nr?: string; t?: string }> }) {
  const { nr = "", t = "" } = await searchParams;
  const o = getOrderByNumber(nr);
  if (!o || !safeEqual(o.token, t)) notFound();
  const items = getOrderItems(o.id);
  const paid = o.payment_status === "paid";
  return (
    <div className="container section" style={{ maxWidth: 820 }}>
      {paid ? (
        <>
          <ClearCartOnce orderNumber={o.number} />
          <span className="eyebrow">Bestelling {o.number}</span>
          <h1 style={{ fontSize: "var(--fs-2xl)" }}>Dankjewel, {o.name.split(" ")[0]}! We gaan voor je aan de slag.</h1>
          <p className="lead">Je ontvangt een bevestiging op {o.email}. We controleren eerst je ontwerp met de hand en verwachten je bestelling te verzenden op <strong>{o.expected_ship_date ? formatDate(o.expected_ship_date) : "-"}</strong>.</p>
        </>
      ) : (
        <>
          <span className="eyebrow">Bestelling {o.number}</span>
          <h1 style={{ fontSize: "var(--fs-2xl)" }}>{o.payment_status === "canceled" ? "Je hebt de betaling geannuleerd" : o.payment_status === "open" ? "We wachten nog op je betaling" : "De betaling is niet gelukt"}</h1>
          <p className="lead">Geen zorgen: je bestelling en ontwerpen staan klaar. Probeer het nog een keer.</p>
          <RetryPayment nr={o.number} t={o.token} />
        </>
      )}
      <div className="card" style={{ marginTop: "var(--s6)" }}>
        {items.map((i) => (
          <div key={i.id} className="cart-line" style={{ gridTemplateColumns: "90px 1fr auto" }}>
            <div className="thumb" dangerouslySetInnerHTML={{ __html: i.preview_svg ?? "" }} />
            <div><strong>{i.qty}× {i.product_name}</strong><br /><span className="muted" style={{ fontSize: "var(--fs-sm)" }}>{i.material_name} · {i.size_label}</span></div>
            <span>{formatEuro(i.line_cents)}</span>
          </div>
        ))}
        <p style={{ textAlign: "right", marginTop: "var(--s4)", fontWeight: 700 }}>Totaal {formatEuro(o.total_cents)} <span className="muted" style={{ fontWeight: 400 }}>(incl. {formatEuro(o.vat_cents)} btw)</span></p>
      </div>
      <div className="row" style={{ marginTop: "var(--s5)" }}>
        <Link href={`/bestelling-volgen?nr=${o.number}&t=${o.token}`} className="btn btn-ghost">Volg je bestelling</Link>
        <Link href="/shop" className="link-arrow">Verder winkelen</Link>
      </div>
    </div>
  );
}
