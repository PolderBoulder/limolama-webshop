import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProduct, getProducts, getMaterials, getSettings, expectedShipDate, formatDate, fromPrice, SITE_URL } from "@/lib/catalog";
import ProductConfigurator from "@/components/ProductConfigurator";
import ProductCard from "@/components/ProductCard";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  return {
    title: `${p.name} personaliseren`,
    description: `${p.short} ${p.description}`.slice(0, 158),
    alternates: { canonical: `/shop/${p.slug}` },
    openGraph: { title: p.name, description: p.short, images: [`/shop-img/${p.slug}.svg`] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  const materials = getMaterials();
  const settings = getSettings();
  const related = getProducts().filter((p) => p.slug !== product.slug && (p.collection === product.collection || p.occasions.some((o) => product.occasions.includes(o)))).slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: product.name, description: product.description,
    image: `${SITE_URL}/shop-img/${product.slug}.svg`, brand: { "@type": "Brand", name: "Limolama" }, sku: `LL-${product.id}`,
    material: product.materials.map((m) => materials.find((x) => x.slug === m.materialSlug)?.name).join(", "),
    offers: { "@type": "Offer", priceCurrency: "EUR", price: (fromPrice(product) / 100).toFixed(2), availability: "https://schema.org/MadeToOrder", url: `${SITE_URL}/shop/${product.slug}` },
  };
  return (
    <>
      <div className="container pdp">
        <ProductConfigurator product={product} materials={materials} settings={settings} shipDate={formatDate(expectedShipDate(product.productionDays))} />
      </div>
      {related.length > 0 && (
        <section className="container section-tight">
          <div className="section-head"><h2 style={{ fontSize: "var(--fs-xl)" }}>Misschien ook iets voor jou</h2></div>
          <div className="grid grid-4">{related.map((p) => <ProductCard key={p.slug} product={p} materials={materials} />)}</div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
