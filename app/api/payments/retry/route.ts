import { NextResponse } from "next/server";
import { getOrderByNumber, startPayment } from "@/lib/orders";
import { safeEqual } from "@/lib/auth";

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const o = getOrderByNumber(String(b.nr ?? ""));
  if (!o || !safeEqual(o.token, String(b.t ?? ""))) return NextResponse.json({ error: "Bestelling niet gevonden" }, { status: 404 });
  if (o.payment_status === "paid" || o.status === "cancelled") return NextResponse.json({ error: "Deze bestelling hoeft niet meer betaald te worden." }, { status: 400 });
  const redirect = await startPayment({ id: o.id, number: o.number, token: o.token, totalCents: o.total_cents });
  return NextResponse.json({ redirect });
}
