import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OCCASIONS } from "@/lib/catalog-data";
import { filterProducts, getMaterials } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";

export function generateStaticParams() { return OCCASIONS.map((o) => ({ slug: o.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const o = OCCASIONS.find((x) => x.slug === slug);
  return o ? { title: o.title, description: o.intro, alternates: { canonical: `/gelegenheden/${o.slug}` } } : {};
}

export default async function Gelegenheid({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const o = OCCASIONS.find((x) => x.slug === slug);
  if (!o) notFound();
  const products = filterProducts({ gelegenheid: o.slug });
  return (
    <div className="container">
      <div className="page-head"><nav className="breadcrumbs" aria-label="Kruimelpad"><ol><li><Link href="/gelegenheden">Gelegenheden</Link></li></ol></nav><h1>{o.title}</h1><p className="lead">{o.intro}</p></div>
      <div className="grid grid-4">{products.map((p) => <ProductCard key={p.slug} product={p} materials={getMaterials()} />)}</div>
      <p style={{ marginTop: "var(--s6)" }}><Link href="/gelegenheden" className="link-arrow">Alle gelegenheden</Link></p>
    </div>
  );
}
