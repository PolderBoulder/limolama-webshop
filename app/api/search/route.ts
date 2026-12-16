import { NextResponse } from "next/server";
import { getProducts, searchProducts, fromPrice } from "@/lib/catalog";
import { formatEuro } from "@/lib/pricing";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.slice(0, 60) ?? "";
  if (q.trim().length < 2) return NextResponse.json({ results: [] });
  const results = searchProducts(getProducts(), q).slice(0, 6).map((p) => ({ slug: p.slug, name: p.name, price: formatEuro(fromPrice(p)) }));
  return NextResponse.json({ results });
}
