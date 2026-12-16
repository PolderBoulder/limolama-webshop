import { getMaterials, getProduct } from "@/lib/catalog";
import { productSvg } from "@/components/ProductVisual";

// Productafbeelding als SVG (voor feeds/social). Vervang door echte productfoto's vóór livegang.
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug.replace(/\.svg$/, ""));
  if (!p) return new Response("Niet gevonden", { status: 404 });
  return new Response(productSvg(p, getMaterials(), { uid: "img" }), { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=3600" } });
}
