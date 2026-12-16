import { notFound } from "next/navigation";
import { getOrderByNumber, paymentProviderName } from "@/lib/orders";
import { safeEqual } from "@/lib/auth";
import { formatEuro } from "@/lib/pricing";
import DemoPay from "@/components/DemoPay";

export const dynamic = "force-dynamic";
export const metadata = { title: "Testbetaling", robots: { index: false } };

export default async function DemoPayPage({ searchParams }: { searchParams: Promise<{ nr?: string; t?: string }> }) {
  const { nr = "", t = "" } = await searchParams;
  if (paymentProviderName() !== "demo") notFound();
  const o = getOrderByNumber(nr);
  if (!o || !safeEqual(o.token, t)) notFound();
  return <div className="container section"><DemoPay nr={o.number} t={o.token} amount={formatEuro(o.total_cents)} /></div>;
}
