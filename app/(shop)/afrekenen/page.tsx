import type { Metadata } from "next";
import { getMaterials, getProducts, getSettings } from "@/lib/catalog";
import { paymentProviderName } from "@/lib/orders";
import Checkout from "@/components/Checkout";

export const metadata: Metadata = { title: "Afrekenen", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  return <Checkout products={getProducts()} materials={getMaterials()} settings={getSettings()} demoPayments={paymentProviderName() === "demo"} />;
}
