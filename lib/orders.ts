import "server-only";
import crypto from "node:crypto";
import { db, now } from "./db";
import { getDiscount, getMaterials, getProduct, getSettings, expectedShipDate, IS_DEMO, SITE_URL, formatDate } from "./catalog";
import { unitPrice, lineTotal, orderTotals, formatEuro } from "./pricing";
import { sanitizeDesign, validateDesign, hasErrors } from "./validation";
import { renderPreviewSvg } from "./render";
import { statusLabel, type CartLineInput, type OrderStatus } from "./types";

export interface CheckoutInput {
  lines: CartLineInput[];
  email: string;
  name: string;
  phone?: string;
  address: { street: string; postcode: string; city: string; country: string };
  business?: { company: string; vatNumber?: string; reference?: string } | null;
  shippingMethod: string;
  giftMessage?: string;
  giftWrap: boolean;
  discountCode?: string;
  marketingConsent: boolean;
  termsAccepted: boolean;
  designsConfirmed: boolean;
  desiredDate?: string;
}

export class CheckoutError extends Error {
  constructor(message: string, public field?: string) { super(message); }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const POSTCODE_NL = /^[1-9][0-9]{3}\s?[A-Za-z]{2}$/;

function clean(s: unknown, max = 200): string {
  return String(s ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
}

export interface PricedLine {
  productId: number; productSlug: string; productName: string; materialSlug: string; materialName: string;
  sizeId: number; sizeLabel: string; widthMm: number; heightMm: number; qty: number;
  unitCents: number; tierPct: number; lineCents: number; design: ReturnType<typeof sanitizeDesign>; previewSvg: string | null;
  productionDays: number;
}

/** Herberekent en valideert alle regels server-side. Clientprijzen worden genegeerd. */
export function priceLines(lines: CartLineInput[]): PricedLine[] {
  if (!Array.isArray(lines) || lines.length === 0) throw new CheckoutError("Je winkelwagen is leeg.");
  if (lines.length > 50) throw new CheckoutError("Maximaal 50 regels per bestelling. Neem contact op voor grotere aantallen.");
  const settings = getSettings();
  const materials = getMaterials();
  return lines.map((l, idx) => {
    const product = getProduct(clean(l.productSlug, 80));
    if (!product) throw new CheckoutError(`Product ${idx + 1} is niet meer beschikbaar.`);
    const qty = Math.floor(Number(l.qty));
    if (!(qty >= 1 && qty <= 500)) throw new CheckoutError(`Ongeldig aantal bij ${product.name}.`);
    if (product.stock !== null && product.stock < qty) throw new CheckoutError(`Van ${product.name} zijn er nog ${product.stock} beschikbaar.`);
    const size = product.sizes.find((s) => s.id === Number(l.sizeId));
    const matOpt = product.materials.find((m) => m.materialSlug === l.materialSlug);
    const material = materials.find((m) => m.slug === l.materialSlug);
    if (!size || !matOpt || !material) throw new CheckoutError(`Kies opnieuw materiaal en afmeting voor ${product.name}.`);
    let design = null;
    if (product.personalizable) {
      design = sanitizeDesign(l.design);
      if (!design || design.productSlug !== product.slug) throw new CheckoutError(`Het ontwerp voor ${product.name} ontbreekt. Personaliseer het product opnieuw.`);
      design.materialSlug = material.slug;
      design.sizeId = size.id;
      const issues = validateDesign(design, product, { tolerance: 3 });
      if (hasErrors(issues)) throw new CheckoutError(`${product.name}: ${issues.find((i) => i.severity === "error")!.message}`);
      for (const el of design.elements) if (el.type === "image") {
        const up = db().prepare("SELECT id FROM uploads WHERE id = ?").get(el.uploadId);
        if (!up || el.src !== `/api/uploads/${el.uploadId}`) throw new CheckoutError(`${product.name}: een afbeelding is verlopen. Upload deze opnieuw.`);
      }
    }
    const up = unitPrice(product, material.slug, size.id, design, settings);
    const lt = lineTotal(up.unitCents, qty, settings.tiers);
    const previewSvg = design ? renderPreviewSvg(product, size, material, design.elements, { uid: `o${idx}` }) : null;
    return {
      productId: product.id, productSlug: product.slug, productName: product.name, materialSlug: material.slug, materialName: material.name,
      sizeId: size.id, sizeLabel: size.label, widthMm: size.widthMm, heightMm: size.heightMm, qty,
      unitCents: up.unitCents, tierPct: lt.tierPct, lineCents: lt.totalCents, design, previewSvg, productionDays: product.productionDays,
    };
  });
}

export function quote(lines: CartLineInput[], shippingMethod: string, giftWrap: boolean, discountCode?: string) {
  const priced = priceLines(lines);
  const settings = getSettings();
  const subtotal = priced.reduce((n, l) => n + l.lineCents, 0);
  const discount = discountCode ? getDiscount(discountCode) : null;
  const totals = orderTotals(subtotal, { shippingMethodId: shippingMethod, giftWrapCount: giftWrap ? 1 : 0, discount }, settings);
  if (discountCode && !discount) totals.discountError = "Deze kortingscode kennen we niet.";
  const maxDays = Math.max(...priced.map((l) => l.productionDays));
  const method = settings.shippingMethods.find((m) => m.id === shippingMethod) ?? settings.shippingMethods[0];
  return { priced, totals, shipDate: expectedShipDate(maxDays), method };
}

function orderNumber(): string {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `LL${ymd}-${crypto.randomInt(1000, 9999)}`;
}

export function createOrder(input: CheckoutInput) {
  const email = clean(input.email, 120).toLowerCase();
  const name = clean(input.name, 120);
  if (!name) throw new CheckoutError("Vul je naam in.", "name");
  if (!EMAIL_RE.test(email)) throw new CheckoutError("Vul een geldig e-mailadres in.", "email");
  const address = { street: clean(input.address?.street), postcode: clean(input.address?.postcode, 12).toUpperCase(), city: clean(input.address?.city, 80), country: clean(input.address?.country, 2) || "NL" };
  const settings = getSettings();
  const method = settings.shippingMethods.find((m) => m.id === input.shippingMethod);
  if (!method) throw new CheckoutError("Kies een bezorgoptie.", "shippingMethod");
  if (method.id !== "afhalen") {
    if (!address.street) throw new CheckoutError("Vul je straat en huisnummer in.", "street");
    if (!address.city) throw new CheckoutError("Vul je woonplaats in.", "city");
    if (address.country === "NL" && !POSTCODE_NL.test(address.postcode)) throw new CheckoutError("Vul een geldige postcode in, bijvoorbeeld 1234 AB.", "postcode");
    if (!["NL", "BE"].includes(address.country)) throw new CheckoutError("We bezorgen voorlopig alleen in Nederland en België.", "country");
  }
  if (!input.termsAccepted) throw new CheckoutError("Ga akkoord met de algemene voorwaarden.", "terms");
  if (!input.designsConfirmed) throw new CheckoutError("Bevestig dat je je ontwerp(en) hebt gecontroleerd.", "designs");

  const { priced, totals, shipDate } = quote(input.lines, method.id, !!input.giftWrap, clean(input.discountCode, 40) || undefined);
  if (totals.discountError) throw new CheckoutError(totals.discountError, "discount");
  const business = input.business?.company ? { company: clean(input.business.company), vatNumber: clean(input.business.vatNumber, 20), reference: clean(input.business.reference, 60) } : null;
  const number = orderNumber();
  const token = crypto.randomBytes(16).toString("hex");
  const ts = now();
  const provider = paymentProviderName();

  const conn = db();
  const id = conn.transaction(() => {
    const r = conn.prepare(`INSERT INTO orders (number,token,status,email,name,phone,address,billing,shipping_method,gift_message,gift_wrap,discount_code,subtotal_cents,discount_cents,gift_wrap_cents,shipping_cents,total_cents,vat_cents,payment_provider,payment_status,marketing_consent,desired_date,expected_ship_date,is_demo,created_at,updated_at)
      VALUES (?,?,'received',?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'open',?,?,?,?,?,?)`).run(
      number, token, email, name, clean(input.phone, 30) || null, JSON.stringify(address), business ? JSON.stringify(business) : null, method.id,
      clean(input.giftMessage, 300) || null, input.giftWrap ? 1 : 0, clean(input.discountCode, 40).toUpperCase() || null,
      totals.subtotalCents, totals.discountCents, totals.giftWrapCents, totals.shippingCents, totals.totalCents, totals.vatCents,
      provider, input.marketingConsent ? 1 : 0, clean(input.desiredDate, 10) || null, shipDate.toISOString().slice(0, 10), IS_DEMO || provider === "demo" ? 1 : 0, ts, ts);
    const orderId = Number(r.lastInsertRowid);
    const ins = conn.prepare(`INSERT INTO order_items (order_id,product_id,product_slug,product_name,material_slug,material_name,size_id,size_label,width_mm,height_mm,qty,unit_cents,tier_pct,line_cents,design,preview_svg) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    for (const l of priced) {
      ins.run(orderId, l.productId, l.productSlug, l.productName, l.materialSlug, l.materialName, l.sizeId, l.sizeLabel, l.widthMm, l.heightMm, l.qty, l.unitCents, l.tierPct, l.lineCents, l.design ? JSON.stringify(l.design) : null, l.previewSvg);
      for (const el of l.design?.elements ?? []) if (el.type === "image") conn.prepare("UPDATE uploads SET order_id = ? WHERE id = ?").run(orderId, el.uploadId);
    }
    conn.prepare("INSERT INTO order_events (order_id,status,note,actor,at) VALUES (?,?,?,?,?)").run(orderId, "received", "Bestelling geplaatst", "klant", ts);
    return orderId;
  })();
  return { id, number, token, totalCents: totals.totalCents };
}

// ---------- Orders lezen ----------

export interface OrderRow {
  id: number; number: string; token: string; status: OrderStatus; email: string; name: string; phone: string | null;
  address: { street: string; postcode: string; city: string; country: string };
  billing: { company: string; vatNumber?: string; reference?: string } | null;
  shipping_method: string; gift_message: string | null; gift_wrap: number; discount_code: string | null;
  subtotal_cents: number; discount_cents: number; gift_wrap_cents: number; shipping_cents: number; total_cents: number; vat_cents: number;
  payment_provider: string; payment_id: string | null; payment_status: string; marketing_consent: number;
  desired_date: string | null; expected_ship_date: string | null; is_demo: number; created_at: string; updated_at: string;
}
export interface OrderItemRow {
  id: number; order_id: number; product_slug: string; product_name: string; material_slug: string; material_name: string;
  size_id: number; size_label: string; width_mm: number; height_mm: number; qty: number; unit_cents: number; tier_pct: number;
  line_cents: number; design: string | null; preview_svg: string | null; production_notes: string;
}

function parseOrder(r: Record<string, unknown> | undefined): OrderRow | null {
  if (!r) return null;
  return { ...(r as unknown as OrderRow), address: JSON.parse(r.address as string), billing: r.billing ? JSON.parse(r.billing as string) : null };
}

export function getOrderByNumber(number: string) {
  return parseOrder(db().prepare("SELECT * FROM orders WHERE number = ?").get(number) as Record<string, unknown>);
}
export function getOrderItems(orderId: number): OrderItemRow[] {
  return db().prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id").all(orderId) as OrderItemRow[];
}
export function getOrderEvents(orderId: number) {
  return db().prepare("SELECT * FROM order_events WHERE order_id = ? ORDER BY id").all(orderId) as { status: string; note: string | null; actor: string; at: string }[];
}
export function listOrders(status?: string, q?: string) {
  let sql = "SELECT * FROM orders WHERE 1=1";
  const args: unknown[] = [];
  if (status) { sql += " AND status = ?"; args.push(status); }
  if (q) { sql += " AND (number LIKE ? OR email LIKE ? OR name LIKE ?)"; args.push(`%${q}%`, `%${q}%`, `%${q}%`); }
  sql += " ORDER BY id DESC LIMIT 200";
  return (db().prepare(sql).all(...args) as Record<string, unknown>[]).map((r) => parseOrder(r)!);
}

/** Klant zoekt bestelling op met ordernummer + e-mail (geen account nodig). */
export function findOrderForCustomer(number: string, email: string) {
  const o = getOrderByNumber(clean(number, 20).toUpperCase());
  if (!o || o.email !== clean(email, 120).toLowerCase()) return null;
  return o;
}

// ---------- Statusbeheer ----------

export function setStatus(orderId: number, status: OrderStatus, actor: string, note?: string) {
  const ts = now();
  db().prepare("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?").run(status, ts, orderId);
  db().prepare("INSERT INTO order_events (order_id,status,note,actor,at) VALUES (?,?,?,?,?)").run(orderId, status, note ?? null, actor, ts);
  const o = parseOrder(db().prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as Record<string, unknown>)!;
  const notify: Partial<Record<OrderStatus, string>> = {
    awaiting_approval: "We hebben een vraag over je ontwerp. Je krijgt hierover een apart bericht van ons.",
    in_production: "Goed nieuws: we zijn begonnen met het maken van je bestelling.",
    shipped: "Je bestelling is onderweg!",
    cancelled: "Je bestelling is geannuleerd. Heb je al betaald? Dan storten we het bedrag terug.",
  };
  if (notify[status]) queueEmail(o.email, `${statusLabel(status)} · bestelling ${o.number}`, `Hoi ${o.name},\n\n${notify[status]}\n\nVolg je bestelling: ${SITE_URL}/bestelling-volgen?nr=${o.number}&t=${o.token}\n\nGroet,\nLimolama`);
}

export function markPaid(orderId: number, paymentId: string, actor = "betaalprovider") {
  const conn = db();
  const o = parseOrder(conn.prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as Record<string, unknown>);
  if (!o || o.payment_status === "paid") return;
  conn.transaction(() => {
    conn.prepare("UPDATE orders SET payment_status = 'paid', payment_id = ?, updated_at = ? WHERE id = ?").run(paymentId, now(), orderId);
    if (o.discount_code) conn.prepare("UPDATE discount_codes SET used = used + 1 WHERE code = ? COLLATE NOCASE").run(o.discount_code);
    for (const it of getOrderItems(orderId)) conn.prepare("UPDATE products SET stock = stock - ? WHERE slug = ? AND stock IS NOT NULL").run(it.qty, it.product_slug);
    setStatus(orderId, "paid", actor, "Betaling ontvangen");
    setStatus(orderId, "design_check", "systeem", "Automatisch klaargezet voor ontwerpcontrole");
  })();
  sendConfirmation(orderId);
}

export function markPaymentFailed(orderId: number, status: "failed" | "canceled" | "expired", paymentId?: string) {
  db().prepare("UPDATE orders SET payment_status = ?, payment_id = COALESCE(?, payment_id), updated_at = ? WHERE id = ? AND payment_status != 'paid'").run(status, paymentId ?? null, now(), orderId);
  db().prepare("INSERT INTO order_events (order_id,status,note,actor,at) VALUES (?,?,?,?,?)").run(orderId, "received", `Betaling ${status === "failed" ? "mislukt" : status === "canceled" ? "geannuleerd" : "verlopen"}`, "betaalprovider", now());
}

function sendConfirmation(orderId: number) {
  const o = parseOrder(db().prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as Record<string, unknown>)!;
  const items = getOrderItems(orderId);
  const lines = items.map((i) => `- ${i.qty}× ${i.product_name} (${i.material_name}, ${i.size_label}) ${formatEuro(i.line_cents)}`).join("\n");
  queueEmail(o.email, `Bedankt! Je bestelling ${o.number} is bevestigd`, `Hoi ${o.name},\n\nBedankt voor je bestelling. We controleren eerst je ontwerp en gaan dan voor je aan de slag.\n\n${lines}\n\nTotaal (incl. btw): ${formatEuro(o.total_cents)}\nVerwachte verzending: ${o.expected_ship_date ? formatDate(o.expected_ship_date) : "-"}\n\nVolg je bestelling: ${SITE_URL}/bestelling-volgen?nr=${o.number}&t=${o.token}\n\nPersoonlijk gemaakte producten kun je niet retourneren, tenzij er iets mis is. Dan lossen we het natuurlijk op.\n\nGroet,\nLimolama${o.is_demo ? "\n\n[DEMO-BESTELLING: wordt niet geproduceerd of verzonden]" : ""}`);
}

export function queueEmail(to: string, subject: string, body: string) {
  db().prepare("INSERT INTO email_outbox (to_addr,subject,body,created_at) VALUES (?,?,?,?)").run(to, subject, body, now());
  if (process.env.NODE_ENV !== "test") console.info(`[e-mail] → ${to}: ${subject}`);
}

// ---------- Betalingen ----------

export function paymentProviderName(): "demo" | "mollie" {
  return process.env.PAYMENT_PROVIDER === "mollie" && process.env.MOLLIE_API_KEY ? "mollie" : "demo";
}

/** Start een betaling en geeft de URL terug waar de klant heen moet. */
export async function startPayment(order: { id: number; number: string; token: string; totalCents: number }): Promise<string> {
  if (paymentProviderName() === "demo") return `/betalen/demo?nr=${order.number}&t=${order.token}`;
  const res = await fetch("https://api.mollie.com/v2/payments", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.MOLLIE_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: { currency: "EUR", value: (order.totalCents / 100).toFixed(2) },
      description: `Limolama bestelling ${order.number}`,
      redirectUrl: `${SITE_URL}/bestelling/bedankt?nr=${order.number}&t=${order.token}`,
      webhookUrl: `${SITE_URL}/api/payments/mollie`,
      metadata: { orderId: order.id, number: order.number },
      locale: "nl_NL",
    }),
  });
  if (!res.ok) throw new CheckoutError("Betalen lukt even niet. Probeer het over een paar minuten opnieuw.");
  const p = (await res.json()) as { id: string; _links: { checkout: { href: string } } };
  db().prepare("UPDATE orders SET payment_id = ? WHERE id = ?").run(p.id, order.id);
  return p._links.checkout.href;
}

/** Mollie-webhook: haal status altijd zelf op bij Mollie (nooit vertrouwen op de request body). */
export async function syncMolliePayment(paymentId: string) {
  if (!/^tr_[A-Za-z0-9]+$/.test(paymentId) || !process.env.MOLLIE_API_KEY) return;
  const res = await fetch(`https://api.mollie.com/v2/payments/${paymentId}`, { headers: { Authorization: `Bearer ${process.env.MOLLIE_API_KEY}` } });
  if (!res.ok) return;
  const p = (await res.json()) as { status: string; metadata?: { orderId?: number }; amount: { value: string } };
  const orderId = Number(p.metadata?.orderId);
  const o = parseOrder(db().prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as Record<string, unknown>);
  if (!o || o.payment_id !== paymentId) return;
  if (p.status === "paid" && Math.round(Number(p.amount.value) * 100) === o.total_cents) markPaid(o.id, paymentId);
  else if (["failed", "canceled", "expired"].includes(p.status)) markPaymentFailed(o.id, p.status as "failed", paymentId);
}
