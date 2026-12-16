import { describe, it, expect } from "vitest";
import { unitPrice, lineTotal, orderTotals, discountFor, tierPct } from "@/lib/pricing";
import { validateDesign, sanitizeDesign, hasErrors } from "@/lib/validation";
import { DEFAULT_SETTINGS } from "@/lib/catalog-data";
import { renderProductionSvg, renderPreviewSvg } from "@/lib/render";
import type { Design, Material, Product } from "@/lib/types";

const product = {
  name: "Test", shape: "rounded", basePriceCents: 2000, maxChars: 20, maxElements: 4, personalizable: true,
  sizes: [{ id: 1, label: "10×5", widthMm: 100, heightMm: 50, engraveWmm: 80, engraveHmm: 40, priceDeltaCents: 500 }],
  materials: [{ materialSlug: "eiken", priceDeltaCents: 300 }],
} as unknown as Product;

const text = (o: Partial<Record<string, unknown>> = {}) => ({ id: "t", type: "text", text: "Anna", font: "dmsans", x: 50, y: 25, sizeMm: 8, rotation: 0, align: "middle", ...o });
const design = (els: unknown[], extra: Partial<Design> = {}): Design => ({ productSlug: "p", materialSlug: "eiken", sizeId: 1, elements: els as Design["elements"], ...extra });

describe("prijzen", () => {
  it("telt basis, maat, materiaal en extra personalisatie op", () => {
    const els = [text({ id: "a" }), text({ id: "b" }), text({ id: "c" }), text({ id: "d" })];
    const p = unitPrice(product, "eiken", 1, design(els), DEFAULT_SETTINGS);
    expect(p.unitCents).toBe(2000 + 500 + 300 + 200);
  });
  it("rekent een toeslag voor eigen afbeeldingen", () => {
    const img = { id: "i", type: "image", src: "/api/uploads/" + "a".repeat(32), uploadId: "a".repeat(32), x: 50, y: 25, widthMm: 20, heightMm: 20, naturalW: 1000, naturalH: 1000, rotation: 0, mode: "photo" };
    expect(unitPrice(product, "eiken", 1, design([img]), DEFAULT_SETTINGS).personalizationCents).toBe(500);
  });
  it("past staffelkorting toe", () => {
    expect(tierPct(9, DEFAULT_SETTINGS.tiers)).toBe(0);
    expect(tierPct(25, DEFAULT_SETTINGS.tiers)).toBe(10);
    expect(lineTotal(1000, 50, DEFAULT_SETTINGS.tiers).totalCents).toBe(42500);
  });
  it("berekent verzending, gratis-grens, cadeauverpakking en btw", () => {
    const t = orderTotals(4000, { shippingMethodId: "standaard", giftWrapCount: 1, discount: null }, DEFAULT_SETTINGS);
    expect(t.shippingCents).toBe(495);
    expect(t.totalCents).toBe(4000 + 495 + 395);
    expect(t.vatCents).toBe(Math.round(t.totalCents - t.totalCents / 1.21));
    expect(orderTotals(6000, { shippingMethodId: "standaard", giftWrapCount: 0, discount: null }, DEFAULT_SETTINGS).shippingCents).toBe(0);
  });
  it("controleert kortingscodes", () => {
    const code = { code: "X", type: "pct" as const, value: 10, active: true, minOrderCents: 2500, maxUses: 1, used: 0 };
    expect(discountFor(code, 5000).cents).toBe(500);
    expect(discountFor(code, 2000).error).toBeTruthy();
    expect(discountFor({ ...code, used: 1 }, 5000).error).toBeTruthy();
    expect(discountFor({ ...code, type: "fixed", value: 9999 }, 3000).cents).toBe(3000);
  });
});

describe("ontwerpvalidatie", () => {
  it("accepteert een correct ontwerp", () => expect(validateDesign(design([text()]), product)).toEqual([]));
  it("meldt een leeg ontwerp", () => expect(hasErrors(validateDesign(design([]), product))).toBe(true));
  it("meldt elementen buiten het gravuregebied", () => {
    expect(validateDesign(design([text({ x: 5 })]), product).some((i) => i.code === "bounds")).toBe(true);
  });
  it("meldt te kleine tekst en te veel tekens", () => {
    const issues = validateDesign(design([text({ sizeMm: 1, text: "Dit is echt veel te veel tekst" })]), product);
    expect(issues.some((i) => i.code === "small_text")).toBe(true);
    expect(issues.some((i) => i.code === "chars")).toBe(true);
  });
  it("meldt lage beeldkwaliteit en ontbrekende rechtenbevestiging", () => {
    const img = { id: "i", type: "image", src: "/api/uploads/" + "b".repeat(32), uploadId: "b".repeat(32), x: 50, y: 25, widthMm: 30, heightMm: 30, naturalW: 60, naturalH: 60, rotation: 0, mode: "photo" };
    const codes = validateDesign(design([img]), product).map((i) => i.code);
    expect(codes).toContain("image_quality");
    expect(codes).toContain("rights");
  });
  it("waarschuwt bij overlap", () => {
    expect(validateDesign(design([text({ id: "a" }), text({ id: "b" })]), product).some((i) => i.code === "overlap")).toBe(true);
  });
  it("saneert onbekende velden en externe afbeeldingsbronnen", () => {
    const d = sanitizeDesign({ productSlug: "p", materialSlug: "eiken", sizeId: 1, evil: true, elements: [{ type: "image", src: "https://evil.example/x.png", x: 1, y: 1 }, { type: "script" }] });
    expect(d?.elements.length).toBe(1);
    expect((d as unknown as Record<string, unknown>).evil).toBeUndefined();
    expect(validateDesign(d!, product).some((i) => i.code === "image_src")).toBe(true);
  });
});

describe("rendering", () => {
  const mat: Material = { id: 1, slug: "eiken", name: "Eiken", texture: "wood", colorHex: "#C9A57A", engraveHex: "#3B2616", thicknessMm: 18, description: "", care: "", approved: true, canCut: false };
  it("escapet tekst in SVG", () => {
    const svg = renderPreviewSvg(product, product.sizes[0], mat, [text({ text: "<script>x</script>" })] as Design["elements"], { uid: "t" });
    expect(svg).not.toContain("<script>");
  });
  it("maakt een productiebestand op ware grootte met snijlijn", () => {
    const svg = renderProductionSvg(product, product.sizes[0], design([text()]), { orderNumber: "LL1", material: "Eiken" }, () => "");
    expect(svg).toContain('width="100mm"');
    expect(svg).toContain('id="snijden"');
    expect(svg).toContain("DM Sans");
  });
});
