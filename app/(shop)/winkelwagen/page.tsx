import type { Metadata } from "next";
import { getMaterials, getProducts, getSettings } from "@/lib/catalog";
import CartView from "@/components/CartView";

export const metadata: Metadata = { title: "Winkelwagen", robots: { index: false } };

export default function CartPage() {
  const s = getSettings();
  return (
    <div className="container">
      <div className="page-head" style={{ paddingBottom: "var(--s3)" }}><h1>Winkelwagen</h1></div>
      <CartView products={getProducts()} materials={getMaterials()} freeFrom={s.shippingMethods[0]?.freeFromCents ?? null} />
    </div>
  );
}
