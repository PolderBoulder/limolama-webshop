import type { Metadata, Viewport } from "next";
import { Fraunces, DM_Sans, Josefin_Sans, Cormorant_Garamond, Caveat, Great_Vibes } from "next/font/google";
import "./globals.css";
import { SITE_URL, IS_DEMO } from "@/lib/catalog";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", axes: ["SOFT", "WONK", "opsz"], display: "swap" });
const dmsans = DM_Sans({ subsets: ["latin"], variable: "--font-dmsans", display: "swap" });
const josefin = Josefin_Sans({ subsets: ["latin"], variable: "--font-josefin", display: "swap" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-cormorant", display: "swap" });
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat", display: "swap" });
const greatvibes = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-greatvibes", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Limolama · Persoonlijk gemaakt. Uniek voor jou.", template: "%s · Limolama" },
  description: "Ontwerp in een paar minuten een persoonlijk cadeau van hout, leisteen, leer en meer. Met live preview, duidelijke prijzen en levertijden.",
  openGraph: { siteName: "Limolama", locale: "nl_NL", type: "website" },
  robots: IS_DEMO ? { index: false, follow: false } : { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#F7F4EE", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className={[fraunces, dmsans, josefin, cormorant, caveat, greatvibes].map((f) => f.variable).join(" ")}>
      <body>{children}</body>
    </html>
  );
}
