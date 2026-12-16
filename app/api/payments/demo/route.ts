import { NextResponse } from "next/server";
import { getOrderByNumber, markPaid, markPaymentFailed, paymentProviderName } from "@/lib/orders";
import { safeEqual } from "@/lib/auth";

// Alleen actief zolang de demo-betaalprovider gebruikt wordt.
export async function POST(req: Request) {
  if (paymentProviderName() !== "demo") return NextResponse.json({ error: "Niet beschikbaar" }, { status: 404 });
  const b = await req.json();
  const o = getOrderByNumber(String(b.nr ?? ""));
  if (!o || !safeEqual(o.token, String(b.t ?? ""))) return NextResponse.json({ error: "Bestelling niet gevonden" }, { status: 404 });
  if (b.result === "paid") markPaid(o.id, `demo_${Date.now()}`);
  else markPaymentFailed(o.id, b.result === "canceled" ? "canceled" : "failed");
  return NextResponse.json({ ok: true, redirect: `/bestelling/bedankt?nr=${o.number}&t=${o.token}` });
}
