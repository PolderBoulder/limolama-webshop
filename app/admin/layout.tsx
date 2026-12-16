import type { Metadata } from "next";
import Link from "next/link";
import { currentAdmin } from "@/lib/auth";
import { logout } from "@/lib/admin-actions";
import { IS_DEMO } from "@/lib/catalog";

export const metadata: Metadata = { title: { default: "Beheer", template: "%s · Beheer Limolama" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await currentAdmin();
  if (!admin) return <>{children}</>;
  return (
    <>
      {IS_DEMO && <div className="demo-bar"><strong>Demo-modus.</strong> Betalingen zijn gesimuleerd; e-mails komen in de outbox.</div>}
      <div className="admin">
        <nav className="admin-nav" aria-label="Beheer">
          <Link href="/admin" className="logo"><span className="logo-mark" aria-hidden="true" />beheer</Link>
          <Link href="/admin">Dashboard</Link>
          <Link href="/admin/bestellingen">Bestellingen</Link>
          <Link href="/admin/bestellingen?status=ready_for_production">Productieplanning</Link>
          <Link href="/admin/producten">Producten &amp; prijzen</Link>
          <Link href="/admin/materialen">Materialen</Link>
          <Link href="/admin/kortingscodes">Kortingscodes</Link>
          <Link href="/admin/instellingen">Prijzen &amp; verzending</Link>
          <Link href="/admin/klanten">Klanten</Link>
          <Link href="/admin/aanvragen">Offertes &amp; contact</Link>
          <Link href="/admin/emails">E-mails</Link>
          <Link href="/" target="_blank">Bekijk shop ↗</Link>
          <form action={logout}><button className="btn btn-sm btn-light" style={{ marginTop: "var(--s4)", marginLeft: 12 }}>Uitloggen</button></form>
        </nav>
        <main className="admin-main">{children}</main>
      </div>
    </>
  );
}
