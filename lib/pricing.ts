// Prijsberekening. Pure functies: dezelfde code draait in de browser (indicatie)
// en op de server (leidend bij het plaatsen van een bestelling).
import type { Design, DiscountCode, Material, PricingSettings, Product } from "./types";

export interface UnitPriceBreakdown {
  baseCents: number;
  sizeCents: number;
  materialCents: number;
  personalizationCents: number;
  unitCents: number;
}

export function unitPrice(
  product: Pick<Product, "basePriceCents" | "sizes" | "materials">,
  materialSlug: string,
  sizeId: number,
  design: Pick<Design, "elements"> | null,
  settings: Pick<PricingSettings, "includedElements" | "extraElementCents" | "imageUploadCents">,
): UnitPriceBreakdown {
  const size = product.sizes.find((s) => s.id === sizeId) ?? product.sizes[0];
  const mat = product.materials.find((m) => m.materialSlug === materialSlug) ?? product.materials[0];
  const els = design?.elements ?? [];
  const extra = Math.max(0, els.length - settings.includedElements) * settings.extraElementCents;
  const images = els.filter((e) => e.type === "image").length * settings.imageUploadCents;
  const baseCents = product.basePriceCents;
  const sizeCents = size?.priceDeltaCents ?? 0;
  const materialCents = mat?.priceDeltaCents ?? 0;
  const personalizationCents = extra + images;
  return { baseCents, sizeCents, materialCents, personalizationCents, unitCents: baseCents + sizeCents + materialCents + personalizationCents };
}

export function tierPct(qty: number, tiers: PricingSettings["tiers"]): number {
  let pct = 0;
  for (const t of [...tiers].sort((a, b) => a.minQty - b.minQty)) if (qty >= t.minQty) pct = t.pct;
  return pct;
}

export function lineTotal(unitCents: number, qty: number, tiers: PricingSettings["tiers"]): { totalCents: number; tierPct: number } {
  const pct = tierPct(qty, tiers);
  return { totalCents: Math.round(unitCents * qty * (1 - pct / 100)), tierPct: pct };
}

export interface OrderTotals {
  subtotalCents: number;
  discountCents: number;
  giftWrapCents: number;
  shippingCents: number;
  totalCents: number;
  vatCents: number;
  discountError?: string;
}

export function discountFor(code: DiscountCode | null | undefined, subtotalCents: number): { cents: number; error?: string } {
  if (!code) return { cents: 0 };
  if (!code.active) return { cents: 0, error: "Deze kortingscode is niet (meer) geldig." };
  if (code.maxUses != null && code.used >= code.maxUses) return { cents: 0, error: "Deze kortingscode is al volledig gebruikt." };
  if (subtotalCents < code.minOrderCents)
    return { cents: 0, error: `Deze code geldt vanaf ${formatEuro(code.minOrderCents)}.` };
  const cents = code.type === "pct" ? Math.round((subtotalCents * code.value) / 100) : Math.min(code.value, subtotalCents);
  return { cents };
}

export function orderTotals(
  subtotalCents: number,
  opts: { shippingMethodId: string; giftWrapCount: number; discount: DiscountCode | null },
  settings: PricingSettings,
): OrderTotals {
  const disc = discountFor(opts.discount, subtotalCents);
  const afterDiscount = subtotalCents - disc.cents;
  const method = settings.shippingMethods.find((m) => m.id === opts.shippingMethodId) ?? settings.shippingMethods[0];
  const shippingCents = method.freeFromCents != null && afterDiscount >= method.freeFromCents ? 0 : method.priceCents;
  const giftWrapCents = opts.giftWrapCount * settings.giftWrapCents;
  const totalCents = afterDiscount + shippingCents + giftWrapCents;
  const vatCents = Math.round(totalCents - totalCents / (1 + settings.vatRate));
  return { subtotalCents, discountCents: disc.cents, giftWrapCents, shippingCents, totalCents, vatCents, discountError: disc.error };
}

export function formatEuro(cents: number): string {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(cents / 100);
}

export function materialName(materials: Material[], slug: string): string {
  return materials.find((m) => m.slug === slug)?.name ?? slug;
}
