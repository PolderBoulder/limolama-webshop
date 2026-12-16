import "server-only";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { db, now, UPLOAD_DIR } from "./db";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
/** Bewaartermijn voor uploads die niet aan een bestelling gekoppeld zijn (dagen). */
export const UNUSED_UPLOAD_RETENTION_DAYS = 30;

/** Bepaal type op basis van de inhoud (magic bytes), niet op extensie of opgegeven MIME-type. SVG wordt bewust geweigerd (kan scripts bevatten). */
export function sniffImage(buf: Buffer): "image/png" | "image/jpeg" | "image/webp" | null {
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.length > 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

export function saveUpload(buf: Buffer, mime: string, width?: number, height?: number) {
  const id = crypto.randomBytes(16).toString("hex");
  fs.writeFileSync(path.join(UPLOAD_DIR, id), buf, { mode: 0o600 });
  db().prepare("INSERT INTO uploads (id,mime,bytes,width,height,created_at) VALUES (?,?,?,?,?,?)").run(id, mime, buf.length, width ?? null, height ?? null, now());
  return id;
}

export function readUpload(id: string): { buf: Buffer; mime: string } | null {
  if (!/^[a-f0-9]{32}$/.test(id)) return null;
  const row = db().prepare("SELECT mime FROM uploads WHERE id = ?").get(id) as { mime: string } | undefined;
  if (!row) return null;
  const p = path.join(UPLOAD_DIR, id);
  if (!fs.existsSync(p)) return null;
  return { buf: fs.readFileSync(p), mime: row.mime };
}

export function cleanupUploads(): number {
  const cutoff = new Date(Date.now() - UNUSED_UPLOAD_RETENTION_DAYS * 86400_000).toISOString();
  const rows = db().prepare("SELECT id FROM uploads WHERE order_id IS NULL AND created_at < ?").all(cutoff) as { id: string }[];
  for (const r of rows) {
    try { fs.unlinkSync(path.join(UPLOAD_DIR, r.id)); } catch { /* al weg */ }
    db().prepare("DELETE FROM uploads WHERE id = ?").run(r.id);
  }
  return rows.length;
}
