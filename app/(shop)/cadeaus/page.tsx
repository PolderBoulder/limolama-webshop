import type { Metadata } from "next";
import Link from "next/link";
import GiftFinder from "@/components/GiftFinder";
import ProductCard from "@/components/ProductCard";
import { getMaterials, getProducts } from "@/lib/catalog";
import { RECIPIENTS, LANDINGS } from "@/lib/catalog-data";

export const metadata: Metadata = { title: "Cadeaus met naam en persoonlijke cadeau-ideeën", description: "Vind in vier vragen een persoonlijk cadeau. Of zoek op ontvanger: partner, ouders, baby, huisdier of collega.", alternates: { canonical: "/cadeaus" } };

export default function Cadeaus() {
  const materials = getMaterials();
  const products = getProducts();
  return (
    <div className="container">
      <div className="page-head"><span className="eyebrow">Cadeaus</span><h1>Een cadeau dat echt over hen gaat</h1><p className="lead">Beantwoord vier korte vragen, of kies direct voor wie het is.</p></div>
      <GiftFinder />
      <section className="section">
        <h2 style={{ fontSize: "var(--fs-xl)" }}>Shop op ontvanger</h2>
        <div className="chips">{RECIPIENTS.map((r) => <Link key={r.slug} className="chip" href={`/shop?ontvanger=${r.slug}`}>{r.name}</Link>)}</div>
        <h2 style={{ fontSize: "var(--fs-xl)", marginTop: "var(--s6)" }}>Populaire ideeën</h2>
        <div className="chips">{LANDINGS.map((l) => <Link key={l.slug} className="chip" href={`/cadeaus/${l.slug}`}>{l.h1}</Link>)}</div>
      </section>
      <section className="section-tight">
        <div className="section-head"><h2 style={{ fontSize: "var(--fs-xl)" }}>Kleine cadeaus onder de € 20</h2></div>
        <div className="grid grid-4">{products.filter((p) => p.basePriceCents <= 2000).slice(0, 8).map((p) => <ProductCard key={p.slug} product={p} materials={materials} />)}</div>
      </section>
    </div>
  );
}
