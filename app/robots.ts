import type { MetadataRoute } from "next";
import { IS_DEMO, SITE_URL } from "@/lib/catalog";

export default function robots(): MetadataRoute.Robots {
  if (IS_DEMO) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/afrekenen", "/winkelwagen", "/ontwerp/", "/betalen"] }, sitemap: `${SITE_URL}/sitemap.xml` };
}
