import type { MetadataRoute } from "next";
import { getProducts, SITE_URL } from "@/lib/catalog";
import { LANDINGS, OCCASIONS } from "@/lib/catalog-data";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/shop", "/cadeaus", "/gelegenheden", "/materialen", "/ontwerp", "/zakelijk", "/inspiratie", "/over-ons", "/veelgestelde-vragen", "/contact", "/verzending-en-retourneren", "/privacy", "/algemene-voorwaarden"];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...getProducts().map((p) => ({ url: `${SITE_URL}/shop/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...OCCASIONS.map((o) => ({ url: `${SITE_URL}/gelegenheden/${o.slug}`, priority: 0.6 })),
    ...LANDINGS.map((l) => ({ url: `${SITE_URL}/cadeaus/${l.slug}`, priority: 0.6 })),
  ];
}
