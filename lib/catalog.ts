import "server-only";
import { db } from "./db";
import type { DiscountCode, Material, PricingSettings, Product, ProductSize } from "./types";
import { DEFAULT_SETTINGS } from "./catalog-data";

export const APP_MODE: "demo" | "production" = process.env.APP_MODE === "production" ? "production" : "demo";
export const IS_DEMO = APP_MODE === "demo";
export const SITE_URL = (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");

/** Maximale bewerkingsruimte van de standaardproductie (mm). */
export const MAX_WORK_AREA = { w: 426, h: 312 };

type Row = Record<string, unknown>;

function toMaterial(r: Row): Material {
  return {
    id: r.id as number, slug: r.slug as string, name: r.name as string, texture: r.texture as Material["texture"],
    colorHex: r.color_hex as string, engraveHex: r.engrave_hex as string, thicknessMm: r.thickness_mm as number,
    description: r.description as string, care: r.care as string, approved: !!r.approved, canCut: !!r.can_cut,
  };
}

export function getMaterials(includeUnapproved = false): Material[] {
  const rows = db().prepare(`SELECT * FROM materials ${includeUnapproved ? "" : "WHERE approved = 1"} ORDER BY id`).all() as Row[];
  return rows.map(toMaterial);
}

function hydrate(rows: Row[]): Product[] {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id as number);
  const ph = ids.map(() => "?").join(",");
  const sizes = db().prepare(`SELECT * FROM product_sizes WHERE product_id IN (${ph}) ORDER BY id`).all(...ids) as Row[];
  const mats = db().prepare(`SELECT pm.product_id, pm.price_delta_cents, m.slug, m.approved FROM product_materials pm JOIN materials m ON m.id = pm.material_id WHERE pm.product_id IN (${ph}) ORDER BY pm.sort`).all(...ids) as Row[];
  return rows.map((r) => ({
    id: r.id as number, slug: r.slug as string, name: r.name as string, short: r.short as string, description: r.description as string,
    collection: r.collection as string, productType: r.product_type as string,
    occasions: JSON.parse(r.occasions as string), recipients: JSON.parse(r.recipients as string), styles: JSON.parse(r.styles as string),
    shape: r.shape as Product["shape"], basePriceCents: r.base_price_cents as number, isDemoPrice: !!r.is_demo_price,
    personalizable: !!r.personalizable, status: r.status as Product["status"], productionDays: r.production_days as number,
    stock: (r.stock as number | null) ?? null, maxChars: r.max_chars as number, maxElements: r.max_elements as number,
    care: r.care as string, restrictions: r.restrictions as string,
    requiresFoodContact: !!r.requires_food_contact, foodContactValidated: !!r.food_contact_validated,
    requiresChildSafety: !!r.requires_child_safety, childSafetyValidated: !!r.child_safety_validated,
    weightGrams: r.weight_grams as number, sampleText: r.sample_text as string, sampleSubText: r.sample_sub_text as string,
    featured: !!r.featured,
    sizes: sizes.filter((s) => s.product_id === r.id).map((s): ProductSize => ({
      id: s.id as number, label: s.label as string, widthMm: s.width_mm as number, heightMm: s.height_mm as number,
      engraveWmm: s.engrave_w_mm as number, engraveHmm: s.engrave_h_mm as number, priceDeltaCents: s.price_delta_cents as number,
    })),
    materials: mats.filter((m) => m.product_id === r.id && m.approved).map((m) => ({ materialSlug: m.slug as string, priceDeltaCents: m.price_delta_cents as number })),
  }));
}

/** Redenen waarom een product (nog) niet verkocht mag worden. Leeg = verkoopbaar. */
export function launchBlockers(p: Product): string[] {
  const out: string[] = [];
  if (p.status !== "published") out.push("Niet gepubliceerd");
  if (!p.sizes.length) out.push("Geen afmeting");
  if (!p.materials.length) out.push("Geen goedgekeurd materiaal");
  for (const s of p.sizes) {
    const fits = (s.widthMm <= MAX_WORK_AREA.w && s.heightMm <= MAX_WORK_AREA.h) || (s.heightMm <= MAX_WORK_AREA.w && s.widthMm <= MAX_WORK_AREA.h);
    if (!fits) out.push(`Afmeting ${s.label} past niet in de bewerkingsruimte`);
    if (s.engraveWmm > s.widthMm || s.engraveHmm > s.heightMm) out.push(`Gravuregebied ${s.label} is groter dan het product`);
  }
  if (p.requiresFoodContact && !p.foodContactValidated) out.push("Voedselcontact nog niet gevalideerd");
  if (p.requiresChildSafety && !p.childSafetyValidated) out.push("Kinderveiligheid nog niet gevalideerd");
  if (p.isDemoPrice) out.push("Demoprijs (verkoopprijs nog niet bevestigd)");
  if (p.stock !== null && p.stock <= 0) out.push("Niet op voorraad");
  return out;
}

/** In demo-modus tonen we alles wat gepubliceerd en technisch compleet is; in productie alleen wat volledig gevalideerd is. */
export function isSellable(p: Product): boolean {
  const blockers = launchBlockers(p);
  if (APP_MODE === "production") return blockers.length === 0;
  return blockers.every((b) => b.startsWith("Demoprijs") || b.startsWith("Voedselcontact") || b.startsWith("Kinderveiligheid"));
}

export function getAllProducts(): Product[] {
  return hydrate(db().prepare("SELECT * FROM products ORDER BY sort, id").all() as Row[]);
}

export function getProducts(): Product[] {
  return getAllProducts().filter(isSellable);
}

export function getProduct(slug: string, includeUnsellable = false): Product | null {
  const rows = db().prepare("SELECT * FROM products WHERE slug = ?").all(slug) as Row[];
  const p = hydrate(rows)[0];
  if (!p) return null;
  return includeUnsellable || isSellable(p) ? p : null;
}

export function getSettings(): PricingSettings {
  const row = db().prepare("SELECT value FROM settings WHERE key = 'pricing'").get() as { value: string } | undefined;
  return row ? { ...DEFAULT_SETTINGS, ...JSON.parse(row.value) } : DEFAULT_SETTINGS;
}

export function saveSettings(s: PricingSettings) {
  db().prepare("INSERT OR REPLACE INTO settings (key,value) VALUES ('pricing', ?)").run(JSON.stringify(s));
}

export function getDiscount(code: string): DiscountCode | null {
  const r = db().prepare("SELECT * FROM discount_codes WHERE code = ? COLLATE NOCASE").get(code.trim()) as Row | undefined;
  if (!r) return null;
  return { code: r.code as string, type: r.type as "pct" | "fixed", value: r.value as number, active: !!r.active, minOrderCents: r.min_order_cents as number, maxUses: (r.max_uses as number | null) ?? null, used: r.used as number };
}

export function getDiscounts(): DiscountCode[] {
  return (db().prepare("SELECT code FROM discount_codes ORDER BY code").all() as { code: string }[]).map((r) => getDiscount(r.code)!);
}

// ---------- Zoeken & filteren ----------

const SYNONYMS: Record<string, string[]> = {
  plank: ["borrelplank", "serveerplank", "snijplank", "tapasplank", "kaasplank", "broodplank"],
  bord: ["naambord", "bordje", "plaatje", "sign"],
  baby: ["geboorte", "kraamcadeau", "newborn", "kind"],
  hond: ["huisdier", "kat", "penning", "pet"],
  kat: ["huisdier", "hond"],
  bruiloft: ["trouwen", "huwelijk", "wedding", "trouwdag"],
  kerst: ["christmas", "kerstmis", "kersthanger"],
  hout: ["houten", "eiken", "walnoot", "bamboe", "multiplex"],
  logo: ["bedrijf", "zakelijk", "relatiegeschenk", "business"],
  naam: ["naambord", "met naam", "gepersonaliseerd"],
  foto: ["fotogravure", "afbeelding", "portret"],
  onderzetter: ["onderzetters", "coaster"],
  sleutel: ["sleutelhanger"],
};

export function normalize(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
}

export function expandQuery(q: string): string[] {
  const terms = normalize(q).split(/\s+/).filter(Boolean);
  const out = new Set(terms);
  for (const t of terms)
    for (const [k, vals] of Object.entries(SYNONYMS)) {
      if (t.startsWith(k) || vals.some((v) => normalize(v) === t || t.startsWith(normalize(v)))) {
        out.add(k);
        vals.forEach((v) => out.add(normalize(v)));
      }
    }
  return [...out];
}

export function searchProducts(products: Product[], q: string): Product[] {
  const terms = normalize(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return products;
  const expanded = expandQuery(q);
  const scored = products.map((p) => {
    const hay = normalize([p.name, p.short, p.description, p.productType, p.collection, ...p.occasions, ...p.materials.map((m) => m.materialSlug)].join(" "));
    let score = 0;
    for (const t of terms) if (hay.includes(t)) score += 3;
    for (const t of expanded) if (hay.includes(t)) score += 1;
    if (normalize(p.name).includes(normalize(q))) score += 5;
    return { p, score };
  });
  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).map((s) => s.p);
}

export interface ShopFilter {
  q?: string;
  collectie?: string;
  gelegenheid?: string;
  ontvanger?: string;
  materiaal?: string;
  stijl?: string;
  type?: string;
  max?: string;
  levertijd?: string;
  sort?: string;
}

export function fromPrice(p: Product): number {
  const minSize = Math.min(...p.sizes.map((s) => s.priceDeltaCents), 0);
  const minMat = Math.min(...p.materials.map((m) => m.priceDeltaCents), 0);
  return p.basePriceCents + (p.sizes.length ? minSize : 0) + (p.materials.length ? minMat : 0);
}

export function filterProducts(f: ShopFilter): Product[] {
  let list = getProducts();
  if (f.q) list = searchProducts(list, f.q);
  if (f.collectie) list = list.filter((p) => p.collection === f.collectie);
  if (f.gelegenheid) list = list.filter((p) => p.occasions.includes(f.gelegenheid!));
  if (f.ontvanger) list = list.filter((p) => p.recipients.includes(f.ontvanger!));
  if (f.materiaal) list = list.filter((p) => p.materials.some((m) => m.materialSlug === f.materiaal));
  if (f.stijl) list = list.filter((p) => p.styles.includes(f.stijl!));
  if (f.type) list = list.filter((p) => p.productType === f.type);
  if (f.max) { const m = Number(f.max) * 100; if (m) list = list.filter((p) => fromPrice(p) <= m); }
  if (f.levertijd) { const d = Number(f.levertijd); if (d) list = list.filter((p) => p.productionDays <= d); }
  if (f.sort === "prijs-op") list = [...list].sort((a, b) => fromPrice(a) - fromPrice(b));
  if (f.sort === "prijs-af") list = [...list].sort((a, b) => fromPrice(b) - fromPrice(a));
  if (f.sort === "snel") list = [...list].sort((a, b) => a.productionDays - b.productionDays);
  return list;
}

/** Verwachte verzenddatum: productiedagen in werkdagen vanaf vandaag. */
export function expectedShipDate(productionDays: number, from = new Date()): Date {
  const d = new Date(from);
  let n = productionDays;
  while (n > 0) {
    d.setDate(d.getDate() + 1);
    const wd = d.getDay();
    if (wd !== 0 && wd !== 6) n--;
  }
  return d;
}

export function formatDate(d: Date | string): string {
  return new Intl.DateTimeFormat("nl-NL", { weekday: "long", day: "numeric", month: "long" }).format(typeof d === "string" ? new Date(d) : d);
}
