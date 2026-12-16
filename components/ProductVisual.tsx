import type { DesignElement, Material, Product, ProductSize } from "@/lib/types";
import { renderPreviewSvg, sampleElements } from "@/lib/render";

/** Indicatieve productvisual (SVG). Werkt zowel server- als client-side. */
export function productSvg(
  product: Product,
  materials: Material[],
  opts: { materialSlug?: string; sizeId?: number; elements?: DesignElement[]; uid: string; pad?: number },
): string {
  const size: ProductSize = product.sizes.find((s) => s.id === opts.sizeId) ?? product.sizes[0];
  const matSlug = opts.materialSlug ?? product.materials[0]?.materialSlug;
  const material = materials.find((m) => m.slug === matSlug) ?? materials[0];
  const els = opts.elements ?? sampleElements(product, size);
  return renderPreviewSvg(product, size, material, els, { uid: opts.uid.replace(/[^a-zA-Z0-9_-]/g, ""), pad: opts.pad, title: `${product.name} in ${material.name}` });
}

export default function ProductVisual(props: {
  product: Product;
  materials: Material[];
  materialSlug?: string;
  sizeId?: number;
  elements?: DesignElement[];
  uid: string;
  className?: string;
  pad?: number;
}) {
  return <div className={props.className} style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: productSvg(props.product, props.materials, props) }} />;
}
