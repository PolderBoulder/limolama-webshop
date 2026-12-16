import type { ProductSize, Shape } from "./types";

/** SVG-pad voor de productcontour (snijlijn), in mm. */
export function shapePath(shape: Shape, w: number, h: number): string {
  const r = (v: number) => Math.round(v * 100) / 100;
  switch (shape) {
    case "rect":
      return `M0 0H${w}V${h}H0Z`;
    case "rounded": {
      const c = Math.min(w, h) * 0.08;
      return roundedRect(0, 0, w, h, c);
    }
    case "circle": {
      const rx = w / 2, ry = h / 2;
      return `M${r(rx)} 0A${r(rx)} ${r(ry)} 0 1 1 ${r(rx - 0.01)} 0Z`;
    }
    case "board": {
      // Plank met greep aan de bovenkant en ophanggat
      const hw = w * 0.26, hh = h * 0.18, c = Math.min(w, h) * 0.1;
      const hx = (w - hw) / 2;
      const body = roundedRect(0, hh * 0.85, w, h - hh * 0.85, c);
      const handle = roundedRect(hx, 0, hw, hh + c, hw / 2.2);
      const hole = circle(w / 2, hh * 0.45, Math.min(hw, hh) * 0.18, true);
      return `${body} ${handle} ${hole}`;
    }
    case "tag": {
      const c = Math.min(w, h) * 0.18;
      return `${roundedRect(0, 0, w, h, c)} ${circle(w / 2, h * 0.13, Math.min(w, h) * 0.07, true)}`;
    }
    case "ornament": {
      const rx = w / 2, ry = (h * 0.9) / 2, cy = h * 0.1 + ry;
      return `M${r(rx)} ${r(cy - ry)}A${r(rx)} ${r(ry)} 0 1 1 ${r(rx - 0.01)} ${r(cy - ry)}Z ${roundedRect(w * 0.42, 0, w * 0.16, h * 0.14, w * 0.04)} ${circle(w / 2, h * 0.06, w * 0.035, true)}`;
    }
    case "heart": {
      return `M${r(w / 2)} ${r(h)}C${r(w * 0.18)} ${r(h * 0.78)} 0 ${r(h * 0.55)} 0 ${r(h * 0.3)}C0 ${r(h * 0.1)} ${r(w * 0.15)} 0 ${r(w * 0.28)} 0C${r(w * 0.38)} 0 ${r(w * 0.46)} ${r(h * 0.06)} ${r(w / 2)} ${r(h * 0.15)}C${r(w * 0.54)} ${r(h * 0.06)} ${r(w * 0.62)} 0 ${r(w * 0.72)} 0C${r(w * 0.85)} 0 ${r(w)} ${r(h * 0.1)} ${r(w)} ${r(h * 0.3)}C${r(w)} ${r(h * 0.55)} ${r(w * 0.82)} ${r(h * 0.78)} ${r(w / 2)} ${r(h)}Z`;
    }
    case "house":
      return `M${r(w / 2)} 0L${r(w)} ${r(h * 0.36)}V${r(h)}H0V${r(h * 0.36)}Z`;
    case "hexagon":
      return `M${r(w * 0.25)} 0H${r(w * 0.75)}L${r(w)} ${r(h / 2)}L${r(w * 0.75)} ${r(h)}H${r(w * 0.25)}L0 ${r(h / 2)}Z`;
    case "arch":
      return `M0 ${r(h)}V${r(w / 2)}A${r(w / 2)} ${r(w / 2)} 0 0 1 ${r(w)} ${r(w / 2)}V${r(h)}Z`;
  }
}

function roundedRect(x: number, y: number, w: number, h: number, c: number): string {
  const r = (v: number) => Math.round(v * 100) / 100;
  return `M${r(x + c)} ${r(y)}H${r(x + w - c)}Q${r(x + w)} ${r(y)} ${r(x + w)} ${r(y + c)}V${r(y + h - c)}Q${r(x + w)} ${r(y + h)} ${r(x + w - c)} ${r(y + h)}H${r(x + c)}Q${r(x)} ${r(y + h)} ${r(x)} ${r(y + h - c)}V${r(y + c)}Q${r(x)} ${r(y)} ${r(x + c)} ${r(y)}Z`;
}

function circle(cx: number, cy: number, rad: number, reverse = false): string {
  const r = (v: number) => Math.round(v * 100) / 100;
  const sweep = reverse ? 0 : 1;
  return `M${r(cx - rad)} ${r(cy)}A${r(rad)} ${r(rad)} 0 1 ${sweep} ${r(cx + rad)} ${r(cy)}A${r(rad)} ${r(rad)} 0 1 ${sweep} ${r(cx - rad)} ${r(cy)}Z`;
}

/** Gravuregebied in mm (x, y = linkerbovenhoek). Houdt rekening met gaten en grepen. */
export function engraveArea(
  shape: Shape,
  size: Pick<ProductSize, "widthMm" | "heightMm" | "engraveWmm" | "engraveHmm">,
) {
  const w = size.engraveWmm, h = size.engraveHmm;
  let cy = size.heightMm / 2;
  if (shape === "board") cy = size.heightMm * 0.18 * 0.85 + (size.heightMm * (1 - 0.18 * 0.85)) / 2;
  if (shape === "tag") cy = size.heightMm * 0.56;
  if (shape === "ornament") cy = size.heightMm * 0.55;
  if (shape === "house") cy = size.heightMm * 0.64;
  if (shape === "heart") cy = size.heightMm * 0.42;
  if (shape === "arch") cy = size.heightMm * 0.58;
  return { x: (size.widthMm - w) / 2, y: cy - h / 2, w, h };
}
