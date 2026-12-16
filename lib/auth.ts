import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db, now } from "./db";
import { APP_MODE } from "./catalog";

const COOKIE = "ll_admin";
const MAX_AGE = 60 * 60 * 8; // 8 uur

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (APP_MODE === "production") throw new Error("SESSION_SECRET (min. 32 tekens) is verplicht in productie");
  return "demo-only-secret-do-not-use-in-production-0000";
}

export function adminPassword(): string | null {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  return APP_MODE === "demo" ? "demo-admin" : null;
}

export function totpRequired(): boolean {
  return !!process.env.ADMIN_TOTP_SECRET || APP_MODE === "production";
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
}

export async function createSession(user = "admin") {
  const exp = Date.now() + MAX_AGE * 1000;
  const payload = `${user}.${exp}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true, sameSite: "strict", secure: APP_MODE === "production", path: "/", maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function currentAdmin(): Promise<string | null> {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return null;
  const parts = v.split(".");
  if (parts.length !== 3) return null;
  const [user, exp, sig] = parts;
  const expected = sign(`${user}.${exp}`);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  if (Date.now() > Number(exp)) return null;
  return user;
}

export async function requireAdmin(): Promise<string> {
  const u = await currentAdmin();
  if (!u) redirect("/admin/login");
  return u;
}

export function audit(actor: string, action: string, detail?: string) {
  db().prepare("INSERT INTO audit_log (actor,action,detail,at) VALUES (?,?,?,?)").run(actor, action, detail ?? null, now());
}

// ---------- Eenvoudige rate limiting voor login ----------
const attempts = new Map<string, { n: number; until: number }>();
export function loginAllowed(key: string): boolean {
  const a = attempts.get(key);
  return !a || a.n < 5 || Date.now() > a.until;
}
export function loginFailed(key: string) {
  const a = attempts.get(key) ?? { n: 0, until: 0 };
  a.n = Date.now() > a.until && a.n >= 5 ? 1 : a.n + 1;
  a.until = Date.now() + 15 * 60 * 1000;
  attempts.set(key, a);
}
export function loginSucceeded(key: string) {
  attempts.delete(key);
}

export function safeEqual(a: string, b: string): boolean {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

// ---------- TOTP (RFC 6238) voor MFA ----------
function base32Decode(s: string): Buffer {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const clean = s.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = "";
  for (const c of clean) bits += alphabet.indexOf(c).toString(2).padStart(5, "0");
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}

export function totp(secretB32: string, time = Date.now(), step = 30): string {
  const counter = Math.floor(time / 1000 / step);
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter));
  const h = crypto.createHmac("sha1", base32Decode(secretB32)).update(buf).digest();
  const off = h[h.length - 1] & 0xf;
  const code = ((h.readUInt32BE(off) & 0x7fffffff) % 1_000_000).toString().padStart(6, "0");
  return code;
}

export function verifyTotp(code: string): boolean {
  const s = process.env.ADMIN_TOTP_SECRET;
  if (!s) return false;
  const c = code.replace(/\s/g, "");
  return [-1, 0, 1].some((w) => safeEqual(totp(s, Date.now() + w * 30_000), c));
}
