import { NextResponse } from "next/server";
import { MAX_UPLOAD_BYTES, saveUpload, sniffImage } from "@/lib/uploads";

const recent = new Map<string, number[]>();

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const ts = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => ts - t < 60_000);
  if (hits.length >= 20) return NextResponse.json({ error: "Even rustig aan: probeer het over een minuut opnieuw." }, { status: 429 });
  recent.set(ip, [...hits, ts]);

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Geen bestand ontvangen." }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return NextResponse.json({ error: "Dit bestand is groter dan 10 MB. Kies een kleinere versie." }, { status: 413 });
  const buf = Buffer.from(await file.arrayBuffer());
  const mime = sniffImage(buf);
  if (!mime) return NextResponse.json({ error: "Dit bestandstype ondersteunen we niet. Gebruik JPG, PNG of WebP." }, { status: 415 });
  const w = Number(form?.get("width")) || undefined;
  const h = Number(form?.get("height")) || undefined;
  const id = saveUpload(buf, mime, w, h);
  return NextResponse.json({ id, url: `/api/uploads/${id}` });
}
