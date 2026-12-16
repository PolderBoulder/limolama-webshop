import type { Metadata } from "next";
import Link from "next/link";
import { getMaterials, getProducts, fromPrice } from "@/lib/catalog";
import { COLLECTIONS } from "@/lib/catalog-data";
import ProductVisual from "@/components/ProductVisual";
import { formatEuro } from "@/lib/pricing";

export const metadata: Metadata = { title: "Ontwerp je eigen product", description: "Kies een product en ontwerp het zelf met tekst, iconen, templates of je eigen foto. Met live preview.", alternates: { canonical: "/ontwerp" } };

export default function OntwerpIndex() {
  const products = getProducts().filter((p) => p.personalizable);
  const materials = getMaterials();
  return (
    <div className="container">
      <div className="page-head">
        <span className="eyebrow">Ontwerpstudio</span>
        <h1>Waar wil je mee beginnen?</h1>
        <p className="lead">Kies een product. In de studio voeg je tekst, iconen of een eigen foto toe en zie je direct het resultaat.</p>
      </div>
      {COLLECTIONS.map((c) => {
        const list = products.filter((p) => p.collection === c.slug);
        if (!list.length) return null;
        return (
          <section key={c.slug} className="section-tight">
            <h2 style={{ fontSize: "var(--fs-xl)" }}>{c.name}</h2>
            <div className="grid grid-4">
              {list.map((p) => (
                <Link key={p.slug} href={`/ontwerp/${p.slug}`} className="product-card">
                  <div className="visual" style={{ aspectRatio: "1" }}><ProductVisual product={p} materials={materials} uid={`o-${p.slug}`} /></div>
                  <h3>{p.name}</h3>
                  <div className="meta"><span className="price">vanaf {formatEuro(fromPrice(p))}</span><span>Ontwerp →</span></div>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
