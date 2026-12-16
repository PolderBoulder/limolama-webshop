import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getAllProducts, launchBlockers, fromPrice } from "@/lib/catalog";
import { formatEuro } from "@/lib/pricing";

export const metadata = { title: "Producten" };

export default async function Products() {
  await requireAdmin();
  const products = getAllProducts();
  return (
    <>
      <h1>Producten &amp; prijzen</h1>
      <p className="muted" style={{ fontSize: "var(--fs-sm)" }}>Alleen producten zonder open punten worden in productie-modus verkocht. Demoprijzen zijn herkenbaar gemarkeerd.</p>
      <div className="card" style={{ padding: 0, overflowX: "auto" }}>
        <table className="data">
          <thead><tr><th>Product</th><th>Collectie</th><th>Vanaf</th><th>Status</th><th>Productie</th><th>Open punten</th></tr></thead>
          <tbody>{products.map((p) => { const b = launchBlockers(p); return (
            <tr key={p.slug}>
              <td><Link href={`/admin/producten/${p.slug}`}><strong>{p.name}</strong></Link></td>
              <td>{p.collection}</td>
              <td>{formatEuro(fromPrice(p))} {p.isDemoPrice && <span className="tag tag-demo">demo</span>}</td>
              <td>{p.status}</td>
              <td>{p.productionDays} d{p.stock !== null ? ` · voorraad ${p.stock}` : ""}</td>
              <td><small>{b.length ? b.join(" · ") : "✅"}</small></td>
            </tr>); })}
          </tbody>
        </table>
      </div>
    </>
  );
}
