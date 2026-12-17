import "server-only";
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { SEED_MATERIALS, SEED_PRODUCTS, SEED_DISCOUNTS, DEFAULT_SETTINGS } from "./catalog-data";

export const DATA_DIR = path.resolve(process.env.DATA_DIR || "./data");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

const SCHEMA = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS materials (
  id INTEGER PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, texture TEXT NOT NULL,
  color_hex TEXT NOT NULL, engrave_hex TEXT NOT NULL, thickness_mm REAL NOT NULL,
  description TEXT NOT NULL DEFAULT '', care TEXT NOT NULL DEFAULT '', approved INTEGER NOT NULL DEFAULT 0, can_cut INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, short TEXT NOT NULL, description TEXT NOT NULL,
  collection TEXT NOT NULL, product_type TEXT NOT NULL, occasions TEXT NOT NULL, recipients TEXT NOT NULL, styles TEXT NOT NULL,
  shape TEXT NOT NULL, base_price_cents INTEGER NOT NULL, is_demo_price INTEGER NOT NULL DEFAULT 1,
  personalizable INTEGER NOT NULL DEFAULT 1, status TEXT NOT NULL DEFAULT 'draft', production_days INTEGER NOT NULL,
  stock INTEGER, max_chars INTEGER NOT NULL, max_elements INTEGER NOT NULL DEFAULT 8, care TEXT NOT NULL DEFAULT '',
  restrictions TEXT NOT NULL DEFAULT '', requires_food_contact INTEGER NOT NULL DEFAULT 0, food_contact_validated INTEGER NOT NULL DEFAULT 0,
  requires_child_safety INTEGER NOT NULL DEFAULT 0, child_safety_validated INTEGER NOT NULL DEFAULT 0, weight_grams INTEGER NOT NULL DEFAULT 0,
  sample_text TEXT NOT NULL DEFAULT '', sample_sub_text TEXT NOT NULL DEFAULT '', featured INTEGER NOT NULL DEFAULT 0, sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS product_sizes (
  id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE, label TEXT NOT NULL,
  width_mm REAL NOT NULL, height_mm REAL NOT NULL, engrave_w_mm REAL NOT NULL, engrave_h_mm REAL NOT NULL, price_delta_cents INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS product_materials (
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE, material_id INTEGER NOT NULL REFERENCES materials(id),
  price_delta_cents INTEGER NOT NULL DEFAULT 0, sort INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (product_id, material_id)
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS discount_codes (
  code TEXT PRIMARY KEY, type TEXT NOT NULL, value INTEGER NOT NULL, active INTEGER NOT NULL DEFAULT 1,
  min_order_cents INTEGER NOT NULL DEFAULT 0, max_uses INTEGER, used INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY, number TEXT UNIQUE NOT NULL, token TEXT NOT NULL, status TEXT NOT NULL,
  email TEXT NOT NULL, name TEXT NOT NULL, phone TEXT, address TEXT NOT NULL, billing TEXT,
  shipping_method TEXT NOT NULL, gift_message TEXT, gift_wrap INTEGER NOT NULL DEFAULT 0, discount_code TEXT,
  subtotal_cents INTEGER NOT NULL, discount_cents INTEGER NOT NULL, gift_wrap_cents INTEGER NOT NULL, shipping_cents INTEGER NOT NULL,
  total_cents INTEGER NOT NULL, vat_cents INTEGER NOT NULL, payment_provider TEXT NOT NULL, payment_id TEXT,
  payment_status TEXT NOT NULL DEFAULT 'open', marketing_consent INTEGER NOT NULL DEFAULT 0, desired_date TEXT,
  expected_ship_date TEXT, is_demo INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE, product_id INTEGER NOT NULL,
  product_slug TEXT NOT NULL, product_name TEXT NOT NULL, material_slug TEXT NOT NULL, material_name TEXT NOT NULL,
  size_id INTEGER NOT NULL, size_label TEXT NOT NULL, width_mm REAL NOT NULL, height_mm REAL NOT NULL, qty INTEGER NOT NULL,
  unit_cents INTEGER NOT NULL, tier_pct INTEGER NOT NULL DEFAULT 0, line_cents INTEGER NOT NULL,
  design TEXT, preview_svg TEXT, production_notes TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS order_events (
  id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE, status TEXT NOT NULL,
  note TEXT, actor TEXT NOT NULL, at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS uploads (
  id TEXT PRIMARY KEY, mime TEXT NOT NULL, bytes INTEGER NOT NULL, width INTEGER, height INTEGER,
  order_id INTEGER, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS quote_requests (
  id INTEGER PRIMARY KEY, company TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT, product TEXT,
  quantity INTEGER, deadline TEXT, message TEXT, names_csv TEXT, status TEXT NOT NULL DEFAULT 'nieuw', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, order_number TEXT, message TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS email_outbox (
  id INTEGER PRIMARY KEY, to_addr TEXT NOT NULL, subject TEXT NOT NULL, body TEXT NOT NULL, sent INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY, actor TEXT NOT NULL, action TEXT NOT NULL, detail TEXT, at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_items_order ON order_items(order_id);
`;

function seed(db: Database.Database) {
  const tx = db.transaction(() => {
    const has = db.prepare("SELECT COUNT(*) AS n FROM products").get() as { n: number };
    if (has.n > 0) return;
    const insM = db.prepare(`INSERT INTO materials (slug,name,texture,color_hex,engrave_hex,thickness_mm,description,care,approved,can_cut) VALUES (?,?,?,?,?,?,?,?,?,?)`);
    for (const m of SEED_MATERIALS) insM.run(m.slug, m.name, m.texture, m.colorHex, m.engraveHex, m.thicknessMm, m.description, m.care, m.approved ? 1 : 0, m.canCut ? 1 : 0);
    const matId = new Map((db.prepare("SELECT id, slug FROM materials").all() as { id: number; slug: string }[]).map((r) => [r.slug, r.id]));
    const insP = db.prepare(`INSERT INTO products (slug,name,short,description,collection,product_type,occasions,recipients,styles,shape,base_price_cents,is_demo_price,personalizable,status,production_days,stock,max_chars,max_elements,care,restrictions,requires_food_contact,requires_child_safety,weight_grams,sample_text,sample_sub_text,featured,sort) VALUES (?,?,?,?,?,?,?,?,?,?,?,1,?,'published',?,NULL,?,?,?,?,?,?,?,?,?,?,?)`);
    const insS = db.prepare(`INSERT INTO product_sizes (product_id,label,width_mm,height_mm,engrave_w_mm,engrave_h_mm,price_delta_cents) VALUES (?,?,?,?,?,?,?)`);
    const insPM = db.prepare(`INSERT INTO product_materials (product_id,material_id,price_delta_cents,sort) VALUES (?,?,?,?)`);
    SEED_PRODUCTS.forEach((p, i) => {
      const r = insP.run(p.slug, p.name, p.short, p.description, p.collection, p.productType, JSON.stringify(p.occasions), JSON.stringify(p.recipients), JSON.stringify(p.styles), p.shape, p.basePriceCents, p.personalizable === false ? 0 : 1, p.productionDays, p.maxChars, p.maxElements ?? 8, p.care ?? "", p.restrictions ?? "", p.requiresFoodContact ? 1 : 0, p.requiresChildSafety ? 1 : 0, p.weightGrams, p.sampleText, p.sampleSubText ?? "", p.featured ? 1 : 0, i);
      const pid = Number(r.lastInsertRowid);
      for (const s of p.sizes) insS.run(pid, s.label, s.w, s.h, s.ew, s.eh, s.delta ?? 0);
      p.materials.forEach(([slug, delta], j) => insPM.run(pid, matId.get(slug), delta, j));
    });
    const insD = db.prepare(`INSERT INTO discount_codes (code,type,value,min_order_cents,max_uses) VALUES (?,?,?,?,?)`);
    for (const d of SEED_DISCOUNTS) insD.run(d.code, d.type, d.value, d.minOrderCents, d.maxUses);
    db.prepare(`INSERT OR REPLACE INTO settings (key,value) VALUES ('pricing', ?)`).run(JSON.stringify(DEFAULT_SETTINGS));
  });
  tx.immediate();
}

const g = globalThis as unknown as { __limolamaDb?: Database.Database };

export function db(): Database.Database {
  if (!g.__limolamaDb) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    // Meerdere processen kunnen tegelijk starten (bijv. build-workers): bij SQLITE_BUSY kort wachten en opnieuw proberen.
    let conn: Database.Database | undefined;
    for (let attempt = 0; ; attempt++) {
      try {
        conn = new Database(path.join(DATA_DIR, "limolama.db"), { timeout: 10000 });
        conn.pragma("busy_timeout = 10000");
        conn.exec(SCHEMA);
        seed(conn);
        break;
      } catch (e) {
        conn?.close();
        if ((e as { code?: string }).code !== "SQLITE_BUSY" || attempt >= 20) throw e;
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100 + Math.random() * 400);
      }
    }
    g.__limolamaDb = conn;
  }
  return g.__limolamaDb;
}

export function now(): string {
  return new Date().toISOString();
}
