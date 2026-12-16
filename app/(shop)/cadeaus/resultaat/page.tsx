import type { Metadata } from "next";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { fromPrice, getMaterials, getProducts } from "@/lib/catalog";
import { OCCASIONS, RECIPIENTS, STYLES } from "@/lib/catalog-data";

export const metadata: Metadata = { title: "Jouw cadeau-ideeën", robots: { index: false } };

export default async function Resultaat({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const materials = getMaterials();
    const sp = await searchParams;
    const max = Number(sp.max) * 100 || Infinity;
    const scored = getProducts().map((p) => {
      let s = 0;
      if (sp.ontvanger && p.recipients.includes(sp.ontvanger)) s += 3;
      if (sp.gelegenheid && p.occasions.includes(sp.gelegenheid)) s += 3;
      if (sp.stijl && p.styles.includes(sp.stijl)) s += 1;
      if (p.featured) s += 0.5;
      return { p, s, fits: fromPrice(p) <= max };
    });
    let list = scored.filter((x) => x.fits && x.s > 0);
    const relaxed = list.length < 3;
    if (relaxed) list = scored.filter((x) => x.s > 0 || x.fits);
    list.sort((a, b) => b.s - a.s || fromPrice(a.p) - fromPrice(b.p));
    const label = [RECIPIENTS.find((r) => r.slug === sp.ontvanger)?.name, OCCASIONS.find((o) => o.slug === sp.gelegenheid)?.name, STYLES.find((s) => s.slug === sp.stijl)?.name].filter(Boolean).join(" · ");
    return (
      <div className="container">
        <div className="page-head"><span className="eyebrow">Cadeau-hulp</span><h1>Dit zijn onze ideeën voor jou</h1><p className="lead">{label || "Een selectie om mee te beginnen."}{relaxed ? " We hebben de zoekopdracht iets verruimd zodat je genoeg keuze hebt." : ""}</p></div>
        <div className="grid grid-4">{list.slice(0, 8).map(({ p }) => <ProductCard key={p.slug} product={p} materials={materials} />)}</div>
        <p style={{ marginTop: "var(--s6)" }}><Link href="/cadeaus#cadeauhulp" className="link-arrow">Opnieuw beginnen</Link></p>
      </div>
    );
  }
