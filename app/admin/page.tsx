import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAllProducts, launchBlockers, APP_MODE } from "@/lib/catalog";
import { listOrders, paymentProviderName } from "@/lib/orders";
import { cleanupUploads } from "@/lib/uploads";
import { formatEuro } from "@/lib/pricing";
import { statusLabel, ORDER_STATUSES } from "@/lib/types";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  await requireAdmin();
  const removed = cleanupUploads();
  const counts = Object.fromEntries((db().prepare("SELECT status, COUNT(*) n FROM orders GROUP BY status").all() as { status: string; n: number }[]).map((r) => [r.status, r.n]));
  const rev = db().prepare("SELECT COALESCE(SUM(total_cents),0) t, COALESCE(SUM(vat_cents),0) v, COUNT(*) n FROM orders WHERE payment_status='paid' AND created_at >= date('now','-30 day')").get() as { t: number; v: number; n: number };
  const open = (db().prepare("SELECT COUNT(*) n FROM quote_requests WHERE status='nieuw'").get() as { n: number }).n;
  const products = getAllProducts();
  const blocked = products.map((p) => ({ p, b: launchBlockers(p) })).filter((x) => x.b.length);
  const recent = listOrders().slice(0, 8);
  const checks = [
    { ok: APP_MODE === "production", label: "APP_MODE=production" },
    { ok: paymentProviderName() === "mollie", label: "Echte betaalprovider gekoppeld (Mollie)" },
    { ok: !!process.env.ADMIN_TOTP_SECRET, label: "MFA voor beheerders (ADMIN_TOTP_SECRET)" },
    { ok: !!process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32, label: "SESSION_SECRET ingesteld" },
    { ok: blocked.length === 0, label: `Alle producten gevalideerd (${blocked.length} met open punten)` },
    { ok: false, label: "Juridische teksten en bedrijfsgegevens gecontroleerd (handmatig)" },
    { ok: false, label: "Echte productfoto's toegevoegd (handmatig)" },
    { ok: false, label: "Transactionele e-mail via SMTP/e-maildienst (nu: outbox)" },
  ];
  return (
    <>
      <h1>Dashboard</h1>
      <div className="kpis">
        <div className="kpi"><div className="v">{formatEuro(rev.t)}</div><div className="l">Omzet 30 dagen (betaald, incl. btw)</div></div>
        <div className="kpi"><div className="v">{rev.n}</div><div className="l">Betaalde orders 30 dagen</div></div>
        <div className="kpi"><div className="v">{counts.design_check ?? 0}</div><div className="l">Wacht op ontwerpcontrole</div></div>
        <div className="kpi"><div className="v">{(counts.ready_for_production ?? 0) + (counts.in_production ?? 0)}</div><div className="l">Productie (gereed + bezig)</div></div>
        <div className="kpi"><div className="v">{open}</div><div className="l">Nieuwe offerteaanvragen</div></div>
      </div>
      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <section className="card">
          <h2 style={{ fontSize: "var(--fs-lg)" }}>Recente bestellingen</h2>
          {recent.length === 0 ? <p className="muted">Nog geen bestellingen. Plaats een testbestelling in de shop.</p> : (
            <table className="data"><tbody>{recent.map((o) => <tr key={o.id}><td><Link href={`/admin/bestellingen/${o.number}`}>{o.number}</Link><br /><small className="muted">{o.name}</small></td><td><span className={`status status-${o.status}`}>{statusLabel(o.status)}</span></td><td>{formatEuro(o.total_cents)}</td></tr>)}</tbody></table>
          )}
          <h3 style={{ marginTop: "var(--s5)" }}>Per status</h3>
          <div className="chips">{ORDER_STATUSES.map((s) => <Link key={s.id} className="chip" href={`/admin/bestellingen?status=${s.id}`}>{s.label} · {counts[s.id] ?? 0}</Link>)}</div>
        </section>
        <section className="card">
          <h2 style={{ fontSize: "var(--fs-lg)" }}>Klaar voor livegang?</h2>
          <ul style={{ listStyle: "none", padding: 0, fontSize: "var(--fs-sm)" }}>{checks.map((c) => <li key={c.label} style={{ marginBottom: 6 }}>{c.ok ? "✅" : "⬜"} {c.label}</li>)}</ul>
          {blocked.length > 0 && (<details><summary style={{ cursor: "pointer", fontWeight: 600 }}>Producten met open punten ({blocked.length})</summary><ul style={{ fontSize: "var(--fs-xs)" }}>{blocked.map(({ p, b }) => <li key={p.slug}><Link href={`/admin/producten/${p.slug}`}>{p.name}</Link>: {b.join(", ")}</li>)}</ul></details>)}
          <p className="hint">Opruimen: {removed} ongebruikte upload(s) verwijderd volgens bewaarbeleid.</p>
        </section>
      </div>
    </>
  );
}
