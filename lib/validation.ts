// Ontwerpvalidatie: draait live in de studio en opnieuw op de server bij het bestellen.
import type { Design, DesignElement, Product, ProductSize } from "./types";
import { fontById, ICONS } from "./design-assets";
import { engraveArea } from "./shapes";

export type Severity = "error" | "warning";
export interface Issue {
  severity: Severity;
  elementId?: string;
  code: string;
  message: string;
  fix?: string;
}

export interface Box { x1: number; y1: number; x2: number; y2: number }

/** Geschatte afmeting (mm) van een element vóór rotatie. */
export function elementSize(el: DesignElement): { w: number; h: number } {
  if (el.type === "text") {
    const f = fontById(el.font);
    const w = el.text.length * el.sizeMm * f.widthFactor + Math.max(0, el.text.length - 1) * (el.letterSpacing ?? 0);
    return { w, h: el.sizeMm * 0.9 };
  }
  if (el.type === "icon") return { w: el.sizeMm, h: el.sizeMm };
  return { w: el.widthMm, h: el.heightMm };
}

/** As-uitgelijnde begrenzing na rotatie. */
export function elementBox(el: DesignElement, measured?: { w: number; h: number }): Box {
  const { w, h } = measured ?? elementSize(el);
  const a = ((el.rotation || 0) * Math.PI) / 180;
  const cw = Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a));
  const ch = Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a));
  return { x1: el.x - cw / 2, y1: el.y - ch / 2, x2: el.x + cw / 2, y2: el.y + ch / 2 };
}

const MIN_PX_PER_MM_ERROR = 4; // ≈ 100 dpi
const MIN_PX_PER_MM_WARN = 8; // ≈ 200 dpi
const MIN_ICON_MM = 4;
export const MAX_ELEMENTS_HARD = 12;

export function validateDesign(
  design: Design,
  product: Pick<Product, "shape" | "maxChars" | "maxElements" | "personalizable" | "sizes" | "materials">,
  opts: { measured?: Record<string, { w: number; h: number }>; tolerance?: number } = {},
): Issue[] {
  const issues: Issue[] = [];
  const size: ProductSize | undefined = product.sizes.find((s) => s.id === design.sizeId);
  if (!size) return [{ severity: "error", code: "size", message: "Kies een geldige afmeting." }];
  if (!product.materials.some((m) => m.materialSlug === design.materialSlug))
    issues.push({ severity: "error", code: "material", message: "Dit materiaal is niet beschikbaar voor dit product." });

  const area = engraveArea(product.shape, size);
  const tol = opts.tolerance ?? 0.5;
  const els = design.elements;

  if (product.personalizable && els.length === 0)
    issues.push({ severity: "error", code: "empty", message: "Je ontwerp is nog leeg.", fix: "Voeg een tekst toe of kies een template." });

  const maxEls = Math.min(product.maxElements || MAX_ELEMENTS_HARD, MAX_ELEMENTS_HARD);
  if (els.length > maxEls)
    issues.push({ severity: "error", code: "too_many", message: `Maximaal ${maxEls} elementen op dit product.`, fix: "Verwijder een element of combineer teksten." });

  const chars = els.reduce((n, e) => n + (e.type === "text" ? e.text.replace(/\s/g, "").length : 0), 0);
  if (chars > product.maxChars)
    issues.push({ severity: "error", code: "chars", message: `Je gebruikt ${chars} tekens; maximaal ${product.maxChars} past mooi op dit product.`, fix: "Maak je tekst korter." });

  const boxes: { id: string; box: Box }[] = [];
  for (const el of els) {
    const box = elementBox(el, opts.measured?.[el.id]);
    boxes.push({ id: el.id, box });
    if (box.x1 < area.x - tol || box.y1 < area.y - tol || box.x2 > area.x + area.w + tol || box.y2 > area.y + area.h + tol)
      issues.push({ severity: "error", elementId: el.id, code: "bounds", message: `${label(el)} valt buiten het gravuregebied.`, fix: "Verklein het element of schuif het binnen de stippellijn." });

    if (el.type === "text") {
      const f = fontById(el.font);
      if (!el.text.trim()) issues.push({ severity: "error", elementId: el.id, code: "empty_text", message: "Er staat een leeg tekstvak in je ontwerp.", fix: "Typ een tekst of verwijder het vak." });
      if (el.text.length > 80) issues.push({ severity: "error", elementId: el.id, code: "long_text", message: "Een tekstregel mag maximaal 80 tekens hebben." });
      if (el.sizeMm < f.minMm)
        issues.push({ severity: "error", elementId: el.id, code: "small_text", message: `"${short(el.text)}" is te klein om scherp te maken in dit lettertype.`, fix: `Maak de tekst minimaal ${f.minMm} mm of kies een strakker lettertype.` });
      else if (el.sizeMm < f.minMm * 1.3)
        issues.push({ severity: "warning", elementId: el.id, code: "small_text_warn", message: `"${short(el.text)}" is klein; fijne details kunnen wegvallen.`, fix: "Iets groter maakt het beter leesbaar." });
      // eslint-disable-next-line no-control-regex
      if (/[\u0000-\u001f<>]/.test(el.text)) issues.push({ severity: "error", elementId: el.id, code: "chars_invalid", message: "Je tekst bevat tekens die we niet kunnen maken." });
    }
    if (el.type === "icon") {
      if (!ICONS[el.icon]) issues.push({ severity: "error", elementId: el.id, code: "icon", message: "Onbekend icoon." });
      if (el.sizeMm < MIN_ICON_MM) issues.push({ severity: "error", elementId: el.id, code: "small_icon", message: "Dit icoon is te klein voor een scherp resultaat.", fix: `Maak het minimaal ${MIN_ICON_MM} mm.` });
    }
    if (el.type === "image") {
      if (!/^\/api\/uploads\/[a-f0-9]{32}$/.test(el.src))
        issues.push({ severity: "error", elementId: el.id, code: "image_src", message: "Deze afbeelding is niet goed geüpload.", fix: "Upload de afbeelding opnieuw." });
      const ppm = Math.min(el.naturalW / el.widthMm, el.naturalH / el.heightMm);
      if (ppm < MIN_PX_PER_MM_ERROR)
        issues.push({ severity: "error", elementId: el.id, code: "image_quality", message: "Deze afbeelding heeft te weinig pixels voor dit formaat.", fix: "Maak de afbeelding kleiner of upload een grotere versie." });
      else if (ppm < MIN_PX_PER_MM_WARN)
        issues.push({ severity: "warning", elementId: el.id, code: "image_quality_warn", message: "De afbeelding is wat aan de lage kant; het resultaat kan iets zachter worden.", fix: "Een grotere foto geeft scherpere details." });
    }
  }

  if (els.some((e) => e.type === "image") && !design.rightsConfirmed)
    issues.push({ severity: "error", code: "rights", message: "Bevestig dat je de afbeelding mag gebruiken.", fix: "Vink de bevestiging onder je ontwerp aan." });

  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i].box, b = boxes[j].box;
      const ox = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1);
      const oy = Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1);
      if (ox > 1 && oy > 1) {
        issues.push({ severity: "warning", elementId: boxes[j].id, code: "overlap", message: "Twee elementen overlappen elkaar.", fix: "Schuif ze iets uit elkaar als dat niet de bedoeling is." });
      }
    }
  return issues;
}

function short(s: string) {
  return s.length > 18 ? s.slice(0, 16) + "…" : s;
}
function label(el: DesignElement) {
  if (el.type === "text") return `"${short(el.text)}"`;
  if (el.type === "icon") return "Een icoon";
  return "Een afbeelding";
}

export function hasErrors(issues: Issue[]) {
  return issues.some((i) => i.severity === "error");
}

/** Saneert ontwerp-JSON van de client: alleen bekende velden en geldige waarden. */
export function sanitizeDesign(input: unknown): Design | null {
  if (!input || typeof input !== "object") return null;
  const d = input as Record<string, unknown>;
  if (typeof d.productSlug !== "string" || typeof d.materialSlug !== "string" || typeof d.sizeId !== "number") return null;
  const num = (v: unknown, min: number, max: number) => (typeof v === "number" && isFinite(v) ? Math.min(max, Math.max(min, v)) : min);
  const els: DesignElement[] = [];
  for (const raw of Array.isArray(d.elements) ? d.elements.slice(0, MAX_ELEMENTS_HARD + 1) : []) {
    if (!raw || typeof raw !== "object") continue;
    const e = raw as Record<string, unknown>;
    const base = { id: String(e.id ?? "").slice(0, 40), x: num(e.x, -1000, 2000), y: num(e.y, -1000, 2000), rotation: num(e.rotation, -360, 360) };
    if (e.type === "text") els.push({ ...base, type: "text", text: String(e.text ?? "").slice(0, 120), font: String(e.font ?? "fraunces"), sizeMm: num(e.sizeMm, 0.5, 400), align: "middle", letterSpacing: num(e.letterSpacing, 0, 20) });
    else if (e.type === "icon") els.push({ ...base, type: "icon", icon: String(e.icon ?? ""), sizeMm: num(e.sizeMm, 0.5, 400) });
    else if (e.type === "image") els.push({ ...base, type: "image", src: String(e.src ?? ""), uploadId: String(e.uploadId ?? ""), widthMm: num(e.widthMm, 0.5, 500), heightMm: num(e.heightMm, 0.5, 500), naturalW: num(e.naturalW, 1, 20000), naturalH: num(e.naturalH, 1, 20000), mode: e.mode === "logo" ? "logo" : "photo" });
  }
  return { productSlug: d.productSlug.slice(0, 80), materialSlug: d.materialSlug.slice(0, 80), sizeId: d.sizeId, elements: els, rightsConfirmed: d.rightsConfirmed === true };
}
