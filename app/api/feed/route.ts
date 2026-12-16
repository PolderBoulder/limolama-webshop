import { getProducts, getMaterials, SITE_URL, fromPrice, IS_DEMO } from "@/lib/catalog";
import { esc } from "@/lib/render";

// Productfeed (RSS 2.0 met Google-namespace) voor Google Merchant Center.
// In demo-modus bevat de feed een waarschuwing en wordt hij niet geïndexeerd.
export async function GET() {
  const mats = getMaterials();
  const items = getProducts().map((p) => `<item>
<g:id>${p.id}</g:id><title>${esc(p.name)}</title><description>${esc(p.description)}</description>
<link>${SITE_URL}/shop/${p.slug}</link><g:image_link>${SITE_URL}/shop-img/${p.slug}.svg</g:image_link>
<g:price>${(fromPrice(p) / 100).toFixed(2)} EUR</g:price><g:availability>${p.stock === null || p.stock > 0 ? "in_stock" : "out_of_stock"}</g:availability>
<g:condition>new</g:condition><g:brand>Limolama</g:brand><g:identifier_exists>no</g:identifier_exists>
<g:material>${esc(mats.find((m) => m.slug === p.materials[0]?.materialSlug)?.name ?? "")}</g:material>
<g:is_bundle>no</g:is_bundle><g:product_type>${esc(p.collection)}</g:product_type>
</item>`).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>Limolama${IS_DEMO ? " (DEMO – niet indienen)" : ""}</title><link>${SITE_URL}</link><description>Persoonlijk gemaakt. Uniek voor jou.</description>
${items}
</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", ...(IS_DEMO ? { "X-Robots-Tag": "noindex" } : {}) } });
}
