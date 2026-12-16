import Link from "next/link";
import type { Material, Product } from "@/lib/types";
import { fromPrice } from "@/lib/catalog";
import { formatEuro } from "@/lib/pricing";
import ProductVisual from "./ProductVisual";

export default function ProductCard({ product, materials }: { product: Product; materials: Material[] }) {
  return (
    <Link href={`/shop/${product.slug}`} className="product-card">
      <div className="visual"><ProductVisual product={product} materials={materials} uid={`c-${product.slug}`} /></div>
      <h3>{product.name}</h3>
      <p className="muted" style={{ fontSize: "var(--fs-sm)", margin: "0 0 4px" }}>{product.short}</p>
      <div className="meta">
        <span className="price">vanaf {formatEuro(fromPrice(product))}{product.isDemoPrice && <span className="sr-only"> (demoprijs)</span>}</span>
        <span style={{ whiteSpace: "nowrap" }}>{product.productionDays} werkdagen</span>
      </div>
    </Link>
  );
}
