// Gedeelde types voor catalogus, ontwerpen en bestellingen.
// Alle bedragen zijn in eurocenten, inclusief btw.

export type Texture =
  | "wood"
  | "plywood"
  | "bamboo"
  | "slate"
  | "cork"
  | "leather"
  | "acrylic"
  | "metal"
  | "mdf"
  | "paper";

export type Shape =
  | "rect"
  | "rounded"
  | "circle"
  | "board"
  | "tag"
  | "heart"
  | "house"
  | "ornament"
  | "hexagon"
  | "arch";

export interface Material {
  id: number;
  slug: string;
  name: string;
  texture: Texture;
  colorHex: string;
  engraveHex: string;
  thicknessMm: number;
  description: string;
  care: string;
  approved: boolean;
  /** Mag het materiaal gesneden worden (naast graveren)? */
  canCut: boolean;
}

export interface ProductSize {
  id: number;
  label: string;
  widthMm: number;
  heightMm: number;
  /** Gravuregebied binnen het product, gecentreerd */
  engraveWmm: number;
  engraveHmm: number;
  priceDeltaCents: number;
}

export interface ProductMaterialOption {
  materialSlug: string;
  priceDeltaCents: number;
}

export type ProductStatus = "draft" | "published" | "archived";

export interface Product {
  id: number;
  slug: string;
  name: string;
  short: string;
  description: string;
  collection: string;
  productType: string;
  occasions: string[];
  recipients: string[];
  styles: string[];
  shape: Shape;
  basePriceCents: number;
  isDemoPrice: boolean;
  personalizable: boolean;
  status: ProductStatus;
  productionDays: number;
  /** null = maken op bestelling (geen voorraadlimiet) */
  stock: number | null;
  maxChars: number;
  maxElements: number;
  care: string;
  restrictions: string;
  requiresFoodContact: boolean;
  foodContactValidated: boolean;
  requiresChildSafety: boolean;
  childSafetyValidated: boolean;
  weightGrams: number;
  /** Voorbeeldtekst voor de productvisual */
  sampleText: string;
  sampleSubText: string;
  featured: boolean;
  sizes: ProductSize[];
  materials: ProductMaterialOption[];
}

// ---------- Ontwerp ----------

export interface BaseElement {
  id: string;
  x: number; // middelpunt in mm, relatief aan linkerbovenhoek product
  y: number;
  rotation: number; // graden
}

export interface TextElement extends BaseElement {
  type: "text";
  text: string;
  font: string; // font-id uit fonts-meta
  sizeMm: number; // hoogte van hoofdletters ongeveer
  align: "middle";
  letterSpacing?: number;
}

export interface IconElement extends BaseElement {
  type: "icon";
  icon: string;
  sizeMm: number;
}

export interface ImageElement extends BaseElement {
  type: "image";
  src: string; // /api/uploads/<id>
  uploadId: string;
  widthMm: number;
  heightMm: number;
  naturalW: number;
  naturalH: number;
  mode: "photo" | "logo";
}

export type DesignElement = TextElement | IconElement | ImageElement;

export interface Design {
  productSlug: string;
  materialSlug: string;
  sizeId: number;
  elements: DesignElement[];
  /** Klant bevestigt gebruiksrechten op geüploade beelden */
  rightsConfirmed?: boolean;
}

// ---------- Prijzen ----------

export interface ShippingMethod {
  id: string;
  label: string;
  description: string;
  priceCents: number;
  freeFromCents: number | null;
  extraDays: number;
}

export interface PricingSettings {
  vatRate: number; // 0.21
  includedElements: number; // aantal ontwerpelementen in basisprijs
  extraElementCents: number;
  imageUploadCents: number;
  giftWrapCents: number;
  tiers: { minQty: number; pct: number }[];
  shippingMethods: ShippingMethod[];
}

export interface DiscountCode {
  code: string;
  type: "pct" | "fixed";
  value: number; // pct (0-100) of centen
  active: boolean;
  minOrderCents: number;
  maxUses: number | null;
  used: number;
}

export interface CartLineInput {
  productSlug: string;
  materialSlug: string;
  sizeId: number;
  qty: number;
  design: Design | null;
}

export const ORDER_STATUSES = [
  { id: "received", label: "Bestelling ontvangen" },
  { id: "paid", label: "Betaling bevestigd" },
  { id: "design_check", label: "Ontwerpcontrole" },
  { id: "awaiting_approval", label: "Wacht op jouw ontwerpgoedkeuring" },
  { id: "ready_for_production", label: "Gereed voor productie" },
  { id: "in_production", label: "In productie" },
  { id: "quality_check", label: "Kwaliteitscontrole" },
  { id: "ready_to_ship", label: "Gereed voor verzending" },
  { id: "shipped", label: "Verzonden" },
  { id: "delivered", label: "Afgeleverd" },
  { id: "cancelled", label: "Geannuleerd" },
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number]["id"];

export function statusLabel(id: string): string {
  return ORDER_STATUSES.find((s) => s.id === id)?.label ?? id;
}

/** Ontwerpelement zonder id (distributief over de union). */
export type NewElement = DesignElement extends infer T ? (T extends DesignElement ? Omit<T, "id"> : never) : never;
