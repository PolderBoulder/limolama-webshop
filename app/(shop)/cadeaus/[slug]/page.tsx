import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { filterProducts, getMaterials } from "@/lib/catalog";
import { LANDINGS } from "@/lib/catalog-data";

export function generateStaticParams() { return LANDINGS.map((l) => ({ slug: l.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const l = LANDINGS.find((x) => x.slug === slug);
  return l ? { title: l.title, description: l.intro, alternates: { canonical: `/cadeaus/${l.slug}` } } : {};
}

export default async function Landing({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const materials = getMaterials();
  const l = LANDINGS.find((x) => x.slug === slug);
  if (!l) notFound();
  const products = filterProducts(l.filter);
  return (
    <div className="container">
      <div className="page-head"><nav className="breadcrumbs" aria-label="Kruimelpad"><ol><li><Link href="/cadeaus">Cadeaus</Link></li></ol></nav><h1>{l.h1}</h1><p className="lead">{l.intro}</p></div>
      <div className="grid grid-4">{products.map((p) => <ProductCard key={p.slug} product={p} materials={materials} />)}</div>
      <section className="section prose">
        <h2>Zo maak je het persoonlijk</h2>
        <p>Kies een product en open de ontwerpstudio. Typ een naam, datum of korte boodschap, kies een lettertype en voeg eventueel een icoon of eigen foto toe. Je ziet direct hoe het eruit komt te zien, inclusief prijs en verwachte levertijd.</p>
        <p>Twijfel je? <Link href="/cadeaus#cadeauhulp">Laat de cadeau-hulp meedenken</Link> of <Link href="/contact">stel ons je vraag</Link>.</p>
      </section>
    </div>
  );
}
