import { NextResponse } from "next/server";
import { createOrder, startPayment, CheckoutError } from "@/lib/orders";

export async function POST(req: Request) {
  try {
    const b = await req.json();
    const order = createOrder(b);
    const redirect = await startPayment(order);
    return NextResponse.json({ redirect, number: order.number });
  } catch (e) {
    if (e instanceof CheckoutError) return NextResponse.json({ error: e.message, field: e.field }, { status: 400 });
    console.error(e);
    return NextResponse.json({ error: "Er ging iets mis. Je bent niets kwijt; probeer het opnieuw." }, { status: 500 });
  }
}
