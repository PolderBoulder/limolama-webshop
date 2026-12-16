import { currentAdmin, audit } from "@/lib/auth";
import { getOrderByNumber, getOrderItems } from "@/lib/orders";
import { getProduct } from "@/lib/catalog";
import { renderProductionSvg } from "@/lib/render";
import { readUpload } from "@/lib/uploads";
import type { Design } from "@/lib/types";

export async function GET(_req: Request, { params }: { params: Promise<{ nr: string; id: string }> }) {
  const admin = await currentAdmin();
  if (!admin) return new Response("Niet ingelogd", { status: 401 });
  const { nr, id } = await params;
  const o = getOrderByNumber(nr);
  const item = o && getOrderItems(o.id).find((i) => i.id === Number(id));
  if (!o || !item || !item.design) return new Response("Niet gevonden", { status: 404 });
  const product = getProduct(item.product_slug, true);
  if (!product) return new Response("Product niet gevonden", { status: 404 });
  const design = JSON.parse(item.design) as Design;
  const size = { id: item.size_id, label: item.size_label, widthMm: item.width_mm, heightMm: item.height_mm, engraveWmm: 0, engraveHmm: 0, priceDeltaCents: 0 };
  const svg = renderProductionSvg(product, size, design, { orderNumber: o.number, material: item.material_name }, (el) => {
    const f = readUpload(el.uploadId);
    return f ? `data:${f.mime};base64,${f.buf.toString("base64")}` : "";
  });
  audit(admin, "download_production_file", `${o.number} item ${item.id}`);
  return new Response(svg, {
    headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Content-Disposition": `attachment; filename="${o.number}-${item.id}-${item.product_slug}.svg"` },
  });
}
