import type { Metadata } from "next";
import { getMaterials, getProducts, getSettings } from "@/lib/catalog";
import MyDesigns from "@/components/MyDesigns";

export const metadata: Metadata = { title: "Mijn ontwerpen", robots: { index: false } };

export default function Page() {
  return (
    <div className="container">
      <div className="page-head"><h1>Mijn ontwerpen</h1><p className="lead">Opgeslagen op dit apparaat. Pas aan, dupliceer of bestel opnieuw.</p></div>
      <MyDesigns products={getProducts()} materials={getMaterials()} settings={getSettings()} />
    </div>
  );
}
