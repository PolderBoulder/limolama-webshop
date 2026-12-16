import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { listOrders, getOrderItems } from "@/lib/orders";
import { formatEuro } from "@/lib/pricing";
import { ORDER_STATUSES, statusLabel } from "@/lib/types";

export const metadata = { title: "Bestellingen" };

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  await requireAdmin();
  const { status, q } = await searchParams;
  const orders = listOrders(status, q?.slice(0, 60));
  return (
    <>
      <h1>{status ? statusLabel(status) : "Bestellingen"}</h1>
      <form className="row" style={{ marginBottom: "var(--s4)" }}>
        <select name="status" defaultValue={status ?? ""} style={{ width: "auto" }}><option value="">Alle statussen</option>{ORDER_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
        <input name="q" type="search" placeholder="Ordernummer, naam of e-mail" defaultValue={q} style={{ width: 280 }} />
        <button className="btn btn-sm">Filter</button>
      </form>
      <div className="card" style={{ padding: 0, overflowX: "auto" }}>
        <table className="data">
          <thead><tr><th>Order</th><th>Klant</th><th>Producten</th><th>Status</th><th>Betaling</th><th>Verzenden vóór</th><th>Totaal</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td><Link href={`/admin/bestellingen/${o.number}`}><strong>{o.number}</strong></Link><br /><small className="muted">{new Date(o.created_at).toLocaleString("nl-NL")}</small>{o.is_demo ? <><br /><span className="tag tag-demo">demo</span></> : null}</td>
                <td>{o.name}<br /><small className="muted">{o.email}</small>{o.billing?.company && <><br /><small>{o.billing.company}</small></>}</td>
                <td><small>{getOrderItems(o.id).map((i) => `${i.qty}× ${i.product_name}`).join(", ")}</small></td>
                <td><span className={`status status-${o.status}`}>{statusLabel(o.status)}</span></td>
                <td><small>{o.payment_status}</small></td>
                <td><small>{o.desired_date ?? o.expected_ship_date}</small></td>
                <td>{formatEuro(o.total_cents)}</td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={7} className="muted">Geen bestellingen gevonden.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
