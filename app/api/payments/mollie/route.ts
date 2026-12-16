import { syncMolliePayment } from "@/lib/orders";

// Mollie roept deze webhook aan met alleen een payment-id; de status halen we zelf op.
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const id = String(form?.get("id") ?? "");
  await syncMolliePayment(id);
  return new Response("ok");
}
