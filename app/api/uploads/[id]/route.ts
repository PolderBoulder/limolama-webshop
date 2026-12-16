import { readUpload } from "@/lib/uploads";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const f = readUpload(id);
  if (!f) return new Response("Niet gevonden", { status: 404 });
  return new Response(new Uint8Array(f.buf), {
    headers: { "Content-Type": f.mime, "Cache-Control": "private, max-age=86400", "X-Content-Type-Options": "nosniff", "Content-Disposition": "inline" },
  });
}
