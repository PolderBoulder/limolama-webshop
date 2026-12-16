import Link from "next/link";
import { findOrderForCustomer, getOrderByNumber, getOrderItems } from "@/lib/orders";
import { safeEqual } from "@/lib/auth";
import { formatDate } from "@/lib/catalog";
import OrderTimeline from "@/components/OrderTimeline";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bestelling volgen", description: "Bekijk de status van je bestelling met je ordernummer en e-mailadres." };

export default async function Track({ searchParams }: { searchParams: Promise<{ nr?: string; t?: string; email?: string }> }) {
  const { nr = "", t = "", email = "" } = await searchParams;
  let order = null;
  if (nr && t) { const o = getOrderByNumber(nr); if (o && safeEqual(o.token, t)) order = o; }
  else if (nr && email) order = findOrderForCustomer(nr, email);
  const tried = !!nr && !order;
  return (
    <div className="container section" style={{ maxWidth: 760 }}>
      <h1 style={{ fontSize: "var(--fs-2xl)" }}>Bestelling volgen</h1>
      {!order && (
        <form className="card" action="/bestelling-volgen" method="get">
          {tried && <p className="alert alert-error" role="alert">We vonden geen bestelling met deze combinatie. Controleer je ordernummer en e-mailadres.</p>}
          <div className="field-row">
            <div className="field"><label htmlFor="nr">Ordernummer</label><input id="nr" name="nr" type="text" defaultValue={nr} placeholder="LL261216-1234" required /></div>
            <div className="field"><label htmlFor="em">E-mailadres</label><input id="em" name="email" type="email" defaultValue={email} required /></div>
          </div>
          <button className="btn" type="submit">Bekijk status</button>
        </form>
      )}
      {order && (
        <div className="grid grid-2" style={{ alignItems: "start" }}>
          <div className="card">
            <p className="eyebrow">Bestelling {order.number}</p>
            <OrderTimeline status={order.status} />
            {order.payment_status !== "paid" && order.status !== "cancelled" && <p className="alert alert-info">Betaling nog niet ontvangen. <Link href={`/bestelling/bedankt?nr=${order.number}&t=${order.token}`}>Nu betalen</Link></p>}
          </div>
          <div className="card">
            <p><strong>Verwachte verzending:</strong><br />{order.expected_ship_date ? formatDate(order.expected_ship_date) : "-"}</p>
            <ul style={{ paddingLeft: "1.1em", fontSize: "var(--fs-sm)" }}>
              {getOrderItems(order.id).map((i) => <li key={i.id}>{i.qty}× {i.product_name} ({i.material_name})</li>)}
            </ul>
            <p className="muted" style={{ fontSize: "var(--fs-sm)" }}>Vraag over je bestelling? <Link href={`/contact?order=${order.number}`}>Neem contact op</Link>.</p>
          </div>
        </div>
      )}
    </div>
  );
}
