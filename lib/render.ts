// SVG-rendering van producten en ontwerpen.
// Wordt gebruikt voor: productvisuals in de shop, live preview, orderpreview en productiebestanden.
import type { Design, DesignElement, Material, Product, ProductSize, Texture } from "./types";
import { fontById, ICONS } from "./design-assets";
import { shapePath, engraveArea } from "./shapes";

export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function shade(hex: string, amt: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  const r = ch((n >> 16) & 255), g = ch((n >> 8) & 255), b = ch(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

function rgbFrac(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const TEXTURE: Record<Texture, { freq: string; type: "fractalNoise" | "turbulence"; oct: number; tone: number; a: [number, number]; sheen?: number }> = {
  wood: { freq: "0.006 0.2", type: "fractalNoise", oct: 4, tone: -0.35, a: [2.6, -1.0] },
  plywood: { freq: "0.008 0.16", type: "fractalNoise", oct: 3, tone: -0.22, a: [2.0, -0.85] },
  bamboo: { freq: "0.003 0.45", type: "fractalNoise", oct: 2, tone: -0.2, a: [2.2, -0.95] },
  slate: { freq: "0.035 0.05", type: "fractalNoise", oct: 4, tone: 0.18, a: [1.6, -0.62] },
  cork: { freq: "0.5", type: "turbulence", oct: 2, tone: -0.4, a: [2.2, -0.55] },
  leather: { freq: "0.25", type: "fractalNoise", oct: 3, tone: -0.25, a: [1.4, -0.5] },
  acrylic: { freq: "0.01", type: "fractalNoise", oct: 1, tone: 0.1, a: [0, 0], sheen: 0.16 },
  metal: { freq: "0.002 0.9", type: "fractalNoise", oct: 2, tone: 0.25, a: [1.0, -0.38], sheen: 0.22 },
  mdf: { freq: "0.4", type: "fractalNoise", oct: 2, tone: -0.12, a: [1.0, -0.42] },
  paper: { freq: "0.6", type: "fractalNoise", oct: 2, tone: -0.06, a: [0.8, -0.35] },
};

export interface RenderOptions {
  uid: string;
  /** Witruimte rondom het product in mm */
  pad?: number;
  showEngraveArea?: boolean;
  /** Basis-URL voor uploads (productie-export kan data-URL's aanleveren) */
  resolveImage?: (el: Extract<DesignElement, { type: "image" }>) => string;
  title?: string;
}

/** Materiaaldefinities + productvorm (zonder ontwerp). */
export function renderProductBase(
  product: Pick<Product, "shape">,
  size: Pick<ProductSize, "widthMm" | "heightMm">,
  material: Pick<Material, "texture" | "colorHex" | "thicknessMm" | "engraveHex">,
  uid: string,
): { defs: string; body: string } {
  const { widthMm: w, heightMm: h } = size;
  const d = shapePath(product.shape, w, h);
  const tx = TEXTURE[material.texture];
  const [r, g, b] = rgbFrac(shade(material.colorHex, tx.tone));
  const edge = Math.max(1.2, Math.min(material.thicknessMm * 0.7, 6));
  const blur = Math.max(1.5, Math.min(w, h) * 0.025);
  const defs = `
<clipPath id="c-${uid}"><path d="${d}"/></clipPath>
<filter id="s-${uid}" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="${(blur * 0.9).toFixed(2)}" stdDeviation="${blur.toFixed(2)}" flood-color="#252825" flood-opacity="0.22"/></filter>
<filter id="g-${uid}" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}">
  <feTurbulence type="${tx.type}" baseFrequency="${tx.freq}" numOctaves="${tx.oct}" seed="${(uid.length * 7) % 50}"/>
  <feColorMatrix type="matrix" values="0 0 0 0 ${r.toFixed(3)}  0 0 0 0 ${g.toFixed(3)}  0 0 0 0 ${b.toFixed(3)}  ${tx.a[0]} 0 0 0 ${tx.a[1]}"/>
</filter>
<linearGradient id="l-${uid}" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#fff" stop-opacity="${tx.sheen ?? 0.08}"/>
  <stop offset="0.5" stop-color="#fff" stop-opacity="0"/>
  <stop offset="1" stop-color="#000" stop-opacity="${(tx.sheen ?? 0.08) * 0.6}"/>
</linearGradient>
<filter id="e-${uid}" x="-5%" y="-5%" width="110%" height="110%">
  <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="1" seed="3" result="t"/>
  <feDisplacementMap in="SourceGraphic" in2="t" scale="0.25"/>
</filter>
<filter id="p-${uid}" color-interpolation-filters="sRGB">
  <feColorMatrix type="saturate" values="0"/>
  <feComponentTransfer><feFuncR type="table" tableValues="1 0"/><feFuncG type="table" tableValues="1 0"/><feFuncB type="table" tableValues="1 0"/></feComponentTransfer>
  <feColorMatrix type="luminanceToAlpha" result="a"/>
  <feComposite in="a" in2="SourceAlpha" operator="in" result="m"/>
  <feFlood flood-color="${material.engraveHex}"/>
  <feComposite in2="m" operator="in"/>
</filter>
<filter id="k-${uid}" color-interpolation-filters="sRGB">
  <feColorMatrix type="saturate" values="0"/>
  <feComponentTransfer><feFuncR type="table" tableValues="1 0"/><feFuncG type="table" tableValues="1 0"/><feFuncB type="table" tableValues="1 0"/></feComponentTransfer>
  <feColorMatrix type="luminanceToAlpha"/>
  <feComponentTransfer><feFuncA type="discrete" tableValues="0 1 1"/></feComponentTransfer>
  <feComposite in2="SourceAlpha" operator="in" result="m"/>
  <feFlood flood-color="${material.engraveHex}"/>
  <feComposite in2="m" operator="in"/>
</filter>`;
  const body = `
<g filter="url(#s-${uid})"><path d="${d}" transform="translate(0 ${edge.toFixed(2)})" fill="${shade(material.colorHex, -0.38)}"/><path d="${d}" fill="${material.colorHex}"/></g>
<g clip-path="url(#c-${uid})"><rect width="${w}" height="${h}" filter="url(#g-${uid})"/><rect width="${w}" height="${h}" fill="url(#l-${uid})"/></g>
<path d="${d}" fill="none" stroke="${shade(material.colorHex, -0.25)}" stroke-width="0.4" stroke-opacity="0.6"/>`;
  return { defs, body };
}

export function renderElements(
  elements: DesignElement[],
  color: string,
  opts: { uid: string; production?: boolean; resolveImage?: RenderOptions["resolveImage"] },
): string {
  return elements
    .map((el) => {
      const tr = `translate(${el.x.toFixed(2)} ${el.y.toFixed(2)}) rotate(${el.rotation || 0})`;
      if (el.type === "text") {
        const f = fontById(el.font);
        const fam = opts.production ? `'${f.family}'` : `var(${f.cssVar}), '${f.family}', serif`;
        return `<g transform="${tr}"><text x="0" y="0" dy="0.35em" text-anchor="middle" font-family="${esc(fam)}" font-weight="${f.weight}" font-size="${el.sizeMm}" ${el.letterSpacing ? `letter-spacing="${el.letterSpacing}"` : ""} fill="${color}">${esc(el.text)}</text></g>`;
      }
      if (el.type === "icon") {
        const ic = ICONS[el.icon];
        if (!ic) return "";
        const s = el.sizeMm / 24;
        return `<g transform="${tr} scale(${s.toFixed(4)}) translate(-12 -12)"><path d="${ic.path}" fill="${color}" fill-rule="evenodd"/></g>`;
      }
      const href = opts.resolveImage ? opts.resolveImage(el) : el.src;
      const filter = opts.production ? "" : `filter="url(#${el.mode === "logo" ? "k" : "p"}-${opts.uid})"`;
      return `<g transform="${tr}" style="color:${color}"><image href="${esc(href)}" x="${(-el.widthMm / 2).toFixed(2)}" y="${(-el.heightMm / 2).toFixed(2)}" width="${el.widthMm.toFixed(2)}" height="${el.heightMm.toFixed(2)}" preserveAspectRatio="none" ${filter}/></g>`;
    })
    .join("");
}

/** Realistische (indicatieve) preview als volledig SVG-document. */
export function renderPreviewSvg(
  product: Pick<Product, "shape" | "name">,
  size: ProductSize,
  material: Material,
  elements: DesignElement[],
  opts: RenderOptions,
): string {
  const pad = opts.pad ?? Math.max(size.widthMm, size.heightMm) * 0.08;
  const { defs, body } = renderProductBase(product, size, material, opts.uid);
  const area = engraveArea(product.shape, size);
  const vb = `${-pad} ${-pad} ${size.widthMm + pad * 2} ${size.heightMm + pad * 2}`;
  const guide = opts.showEngraveArea
    ? `<rect x="${area.x}" y="${area.y}" width="${area.w}" height="${area.h}" fill="none" stroke="#C27552" stroke-width="0.4" stroke-dasharray="2 1.5"/>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" role="img" aria-label="${esc(opts.title ?? product.name)}"><defs>${defs}</defs>${body}<g filter="url(#e-${opts.uid})" opacity="0.92">${renderElements(elements, material.engraveHex, opts)}</g>${guide}</svg>`;
}

/**
 * Productiebestand: 1:1 in millimeters.
 * Zwart = graveren, rood haarlijn (0,1 mm) = snijden. Tekst blijft tekst (fonts installeren of omzetten naar paden in de ontwerpsoftware).
 */
export function renderProductionSvg(
  product: Pick<Product, "shape" | "name">,
  size: ProductSize,
  design: Design,
  meta: { orderNumber: string; material: string },
  resolveImage: RenderOptions["resolveImage"],
): string {
  const d = shapePath(product.shape, size.widthMm, size.heightMm);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${size.widthMm}mm" height="${size.heightMm}mm" viewBox="0 0 ${size.widthMm} ${size.heightMm}">
<title>${esc(meta.orderNumber)} · ${esc(product.name)} · ${esc(meta.material)} · ${size.widthMm}×${size.heightMm} mm</title>
<g id="graveren">${renderElements(design.elements, "#000000", { uid: "prod", production: true, resolveImage })}</g>
<g id="snijden"><path d="${d}" fill="none" stroke="#FF0000" stroke-width="0.1"/></g>
</svg>`;
}

/** Standaard voorbeeldontwerp voor productvisuals in de shop. */
export function sampleElements(product: Pick<Product, "shape" | "sampleText" | "sampleSubText">, size: ProductSize): DesignElement[] {
  const a = engraveArea(product.shape, size);
  const els: DesignElement[] = [];
  const main = product.sampleText || "Jouw tekst";
  const sub = product.sampleSubText;
  const mainSize = Math.min(a.h * (sub ? 0.32 : 0.4), (a.w / Math.max(main.length, 4)) * 1.7);
  els.push({ id: "s1", type: "text", text: main, font: main.length <= 2 ? "fraunces" : "cormorant", x: a.x + a.w / 2, y: a.y + a.h * (sub ? 0.4 : 0.5), sizeMm: Math.round(mainSize * 10) / 10, rotation: 0, align: "middle" });
  if (sub) {
    const subSize = Math.min(a.h * 0.12, (a.w / Math.max(sub.length, 6)) * 1.15);
    els.push({ id: "s2", type: "text", text: sub, font: "dmsans", x: a.x + a.w / 2, y: a.y + a.h * 0.74, sizeMm: Math.round(subSize * 10) / 10, rotation: 0, align: "middle", letterSpacing: subSize * 0.15 });
  }
  return els;
}
