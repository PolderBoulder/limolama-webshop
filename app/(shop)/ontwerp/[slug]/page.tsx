import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getMaterials, getProduct, getSettings } from "@/lib/catalog";
import Studio from "@/components/Studio";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  return p ? { title: `Ontwerp: ${p.name}`, robots: { index: false }, alternates: { canonical: `/shop/${p.slug}` } } : {};
}

export default async function StudioPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product || !product.personalizable) notFound();
  return (
    <>
      <h1 className="sr-only">Ontwerp je {product.name.toLowerCase()}</h1>
      <Suspense fallback={<div className="container section">Studio laden…</div>}>
        <Studio product={product} materials={getMaterials()} settings={getSettings()} />
      </Suspense>
    </>
  );
}
