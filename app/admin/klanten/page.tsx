import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatEuro } from "@/lib/pricing";

export const metadata = { title: "Klanten" };

export default async function Customers() {
  await requireAdmin();
  const rows = db().prepare(`SELECT email, MAX(name) name, COUNT(*) orders, SUM(CASE WHEN payment_status='paid' THEN total_cents ELSE 0 END) spent, MAX(created_at) last, MAX(marketing_consent) consent, MAX(billing IS NOT NULL) business, MAX(number) lastnr FROM orders GROUP BY email ORDER BY last DESC LIMIT 500`).all() as { email: string; name: string; orders: number; spent: number; last: string; consent: number; business: number; lastnr: string }[];
  return (
    <>
      <h1>Klanten</h1>
      <p className="muted" style={{ fontSize: "var(--fs-sm)" }}>Afgeleid van bestellingen (gastbestellingen, geen accounts). Marketing alleen bij toestemming.</p>
      <div className="card" style={{ padding: 0, overflowX: "auto" }}>
        <table className="data"><thead><tr><th>Klant</th><th>Bestellingen</th><th>Besteed</th><th>Laatste</th><th>Nieuwsbrief</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.email}><td>{r.name}{r.business ? " (zakelijk)" : ""}<br /><small className="muted">{r.email}</small></td><td><Link href={`/admin/bestellingen?q=${encodeURIComponent(r.email)}`}>{r.orders}</Link></td><td>{formatEuro(r.spent)}</td><td><small>{new Date(r.last).toLocaleDateString("nl-NL")}</small></td><td>{r.consent ? "ja" : "nee"}</td></tr>
          ))}{rows.length === 0 && <tr><td colSpan={5} className="muted">Nog geen klanten.</td></tr>}</tbody></table>
      </div>
    </>
  );
}
