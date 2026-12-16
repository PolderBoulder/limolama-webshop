import { NextResponse } from "next/server";
import { quote, CheckoutError } from "@/lib/orders";
import { formatDate } from "@/lib/catalog";

export async function POST(req: Request) {
  try {
    const b = await req.json();
    const q = quote(b.lines, String(b.shippingMethod ?? "standaard"), !!b.giftWrap, b.discountCode ? String(b.discountCode) : undefined);
    return NextResponse.json({
      lines: q.priced.map((l) => ({ productSlug: l.productSlug, unitCents: l.unitCents, lineCents: l.lineCents, tierPct: l.tierPct })),
      totals: q.totals,
      shipDate: formatDate(q.shipDate),
    });
  } catch (e) {
    const msg = e instanceof CheckoutError ? e.message : "Er ging iets mis bij het berekenen.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
