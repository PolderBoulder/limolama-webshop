import type { Metadata } from "next";
import Link from "next/link";
import { OCCASIONS } from "@/lib/catalog-data";
import { getMaterials, getProducts } from "@/lib/catalog";
import ProductVisual from "@/components/ProductVisual";

export const metadata: Metadata = { title: "Gelegenheden", description: "Persoonlijke cadeaus voor elke gelegenheid: bruiloft, geboorte, verjaardag, kerst, housewarming en zakelijk.", alternates: { canonical: "/gelegenheden" } };

export default function Gelegenheden() {
  const products = getProducts(); const materials = getMaterials();
  return (
    <div className="container">
      <div className="page-head"><span className="eyebrow">Gelegenheden</span><h1>Voor elk moment iets persoonlijks</h1></div>
      <div className="grid grid-4">
        {OCCASIONS.map((o, i) => {
          const p = products.find((x) => x.occasions.includes(o.slug) && x.featured) ?? products.find((x) => x.occasions.includes(o.slug));
          return (
            <Link key={o.slug} href={`/gelegenheden/${o.slug}`} className="tile" style={{ background: i % 2 ? "var(--linen-2)" : "var(--sand)", minHeight: 260 }}>
              <div className="tile-visual">{p && <ProductVisual product={p} materials={materials} uid={`g-${o.slug}`} pad={0} />}</div>
              <h3>{o.name}</h3><p>{o.intro}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
