"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "./db";
import { adminPassword, audit, createSession, destroySession, loginAllowed, loginFailed, loginSucceeded, requireAdmin, safeEqual, totpRequired, verifyTotp } from "./auth";
import { getOrderByNumber, setStatus } from "./orders";
import { getSettings, saveSettings } from "./catalog";
import { ORDER_STATUSES, type OrderStatus } from "./types";

const s = (v: FormDataEntryValue | null, max = 2000) => String(v ?? "").trim().slice(0, max);
const cents = (v: FormDataEntryValue | null) => Math.round(Number(String(v ?? "0").replace(",", ".")) * 100);

export async function login(fd: FormData) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (!loginAllowed(ip)) redirect("/admin/login?fout=geblokkeerd");
  const pw = adminPassword();
  if (!pw) redirect("/admin/login?fout=config");
  if (!safeEqual(s(fd.get("password")), pw)) { loginFailed(ip); redirect("/admin/login?fout=1"); }
  if (totpRequired()) {
    if (!process.env.ADMIN_TOTP_SECRET) redirect("/admin/login?fout=config");
    if (!verifyTotp(s(fd.get("code"), 10))) { loginFailed(ip); redirect("/admin/login?fout=mfa"); }
  }
  loginSucceeded(ip);
  await createSession("admin");
  audit("admin", "login", ip);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

export async function updateOrderStatus(fd: FormData) {
  const actor = await requireAdmin();
  const nr = s(fd.get("nr"), 20);
  const status = s(fd.get("status"), 40) as OrderStatus;
  if (!ORDER_STATUSES.some((x) => x.id === status)) throw new Error("Ongeldige status");
  const o = getOrderByNumber(nr);
  if (!o) throw new Error("Order niet gevonden");
  if (["ready_for_production", "in_production"].includes(status) && o.payment_status !== "paid") redirect(`/admin/bestellingen/${nr}?fout=onbetaald`);
  if (status === "ready_for_production" && fd.get("checked") !== "on") redirect(`/admin/bestellingen/${nr}?fout=controle`);
  setStatus(o.id, status, actor, s(fd.get("note"), 500) || undefined);
  audit(actor, "order_status", `${nr} → ${status}`);
  revalidatePath(`/admin/bestellingen/${nr}`);
  redirect(`/admin/bestellingen/${nr}?ok=1`);
}

export async function saveItemNotes(fd: FormData) {
  const actor = await requireAdmin();
  const id = Number(fd.get("id")); const nr = s(fd.get("nr"), 20);
  db().prepare("UPDATE order_items SET production_notes = ? WHERE id = ?").run(s(fd.get("notes"), 2000), id);
  audit(actor, "item_notes", `${nr} item ${id}`);
  redirect(`/admin/bestellingen/${nr}?ok=1`);
}

export async function updateProduct(fd: FormData) {
  const actor = await requireAdmin();
  const slug = s(fd.get("slug"), 80);
  const status = s(fd.get("status"), 20);
  const stockRaw = s(fd.get("stock"), 10);
  db().prepare(`UPDATE products SET name=?, short=?, description=?, base_price_cents=?, is_demo_price=?, status=?, production_days=?, stock=?, max_chars=?, max_elements=?, care=?, restrictions=?, food_contact_validated=?, child_safety_validated=?, featured=? WHERE slug=?`).run(
    s(fd.get("name"), 120), s(fd.get("short"), 200), s(fd.get("description"), 2000), cents(fd.get("price")), fd.get("is_demo_price") === "on" ? 1 : 0,
    ["draft", "published", "archived"].includes(status) ? status : "draft", Math.max(1, Number(fd.get("production_days")) || 1),
    stockRaw === "" ? null : Math.max(0, Number(stockRaw) || 0), Math.max(1, Number(fd.get("max_chars")) || 20), Math.max(1, Math.min(12, Number(fd.get("max_elements")) || 8)),
    s(fd.get("care"), 1000), s(fd.get("restrictions"), 1000), fd.get("food_ok") === "on" ? 1 : 0, fd.get("child_ok") === "on" ? 1 : 0, fd.get("featured") === "on" ? 1 : 0, slug);
  const pid = (db().prepare("SELECT id FROM products WHERE slug = ?").get(slug) as { id: number }).id;
  for (const [k, v] of fd.entries()) {
    const m = /^size_delta_(\d+)$/.exec(k);
    if (m) db().prepare("UPDATE product_sizes SET price_delta_cents = ? WHERE id = ? AND product_id = ?").run(cents(v), Number(m[1]), pid);
    const mm = /^mat_delta_(\d+)$/.exec(k);
    if (mm) db().prepare("UPDATE product_materials SET price_delta_cents = ? WHERE material_id = ? AND product_id = ?").run(cents(v), Number(mm[1]), pid);
  }
  audit(actor, "product_update", slug);
  revalidatePath("/", "layout");
  redirect(`/admin/producten/${slug}?ok=1`);
}

export async function toggleMaterial(fd: FormData) {
  const actor = await requireAdmin();
  const slug = s(fd.get("slug"), 80);
  db().prepare("UPDATE materials SET approved = 1 - approved WHERE slug = ?").run(slug);
  audit(actor, "material_toggle", slug);
  revalidatePath("/", "layout");
  redirect("/admin/materialen");
}

export async function saveDiscount(fd: FormData) {
  const actor = await requireAdmin();
  const code = s(fd.get("code"), 40).toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  if (!code) redirect("/admin/kortingscodes?fout=1");
  const type = fd.get("type") === "fixed" ? "fixed" : "pct";
  const value = type === "pct" ? Math.max(1, Math.min(100, Number(fd.get("value")) || 0)) : cents(fd.get("value"));
  const max = s(fd.get("max_uses"), 10);
  db().prepare(`INSERT INTO discount_codes (code,type,value,active,min_order_cents,max_uses) VALUES (?,?,?,1,?,?) ON CONFLICT(code) DO UPDATE SET type=excluded.type, value=excluded.value, min_order_cents=excluded.min_order_cents, max_uses=excluded.max_uses`).run(code, type, value, cents(fd.get("min_order")), max === "" ? null : Number(max));
  audit(actor, "discount_save", code);
  redirect("/admin/kortingscodes?ok=1");
}

export async function toggleDiscount(fd: FormData) {
  const actor = await requireAdmin();
  const code = s(fd.get("code"), 40);
  db().prepare("UPDATE discount_codes SET active = 1 - active WHERE code = ?").run(code);
  audit(actor, "discount_toggle", code);
  redirect("/admin/kortingscodes");
}

export async function updateSettings(fd: FormData) {
  const actor = await requireAdmin();
  const cur = getSettings();
  const next = {
    ...cur,
    includedElements: Math.max(0, Number(fd.get("includedElements")) || 0),
    extraElementCents: cents(fd.get("extraElement")),
    imageUploadCents: cents(fd.get("imageUpload")),
    giftWrapCents: cents(fd.get("giftWrap")),
    tiers: [1, 2, 3].map((i) => ({ minQty: Number(fd.get(`tierQty${i}`)) || 0, pct: Number(fd.get(`tierPct${i}`)) || 0 })).filter((t) => t.minQty > 1 && t.pct > 0),
    shippingMethods: cur.shippingMethods.map((m) => ({
      ...m,
      priceCents: cents(fd.get(`ship_${m.id}_price`)),
      freeFromCents: s(fd.get(`ship_${m.id}_free`)) === "" ? null : cents(fd.get(`ship_${m.id}_free`)),
    })),
  };
  saveSettings(next);
  audit(actor, "settings_update");
  revalidatePath("/", "layout");
  redirect("/admin/instellingen?ok=1");
}

export async function updateQuoteStatus(fd: FormData) {
  const actor = await requireAdmin();
  const id = Number(fd.get("id"));
  const status = s(fd.get("status"), 20);
  db().prepare("UPDATE quote_requests SET status = ? WHERE id = ?").run(["nieuw", "in behandeling", "offerte verstuurd", "akkoord", "afgewezen"].includes(status) ? status : "nieuw", id);
  audit(actor, "quote_status", `${id} → ${status}`);
  redirect("/admin/aanvragen");
}
