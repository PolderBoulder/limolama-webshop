// Lettertypen, iconen en templates voor de Personalisatiestudio.
import type { NewElement } from "./types";

export interface FontMeta {
  id: string;
  label: string;
  /** CSS-variabele die next/font zet (storefront) */
  cssVar: string;
  /** Echte familienaam (productiebestand) */
  family: string;
  /** Gemiddelde tekenbreedte t.o.v. lettergrootte, voor schatting op de server */
  widthFactor: number;
  /** Minimale tekstgrootte in mm voor een scherpe gravure */
  minMm: number;
  weight: number;
}

export const FONTS: FontMeta[] = [
  { id: "fraunces", label: "Klassiek serif", cssVar: "--font-fraunces", family: "Fraunces", widthFactor: 0.6, minMm: 3, weight: 500 },
  { id: "dmsans", label: "Modern strak", cssVar: "--font-dmsans", family: "DM Sans", widthFactor: 0.58, minMm: 2.5, weight: 500 },
  { id: "josefin", label: "Geometrisch", cssVar: "--font-josefin", family: "Josefin Sans", widthFactor: 0.6, minMm: 3, weight: 500 },
  { id: "cormorant", label: "Elegant", cssVar: "--font-cormorant", family: "Cormorant Garamond", widthFactor: 0.52, minMm: 3.5, weight: 600 },
  { id: "caveat", label: "Handgeschreven", cssVar: "--font-caveat", family: "Caveat", widthFactor: 0.45, minMm: 4, weight: 600 },
  { id: "greatvibes", label: "Sierlijk script", cssVar: "--font-greatvibes", family: "Great Vibes", widthFactor: 0.5, minMm: 6, weight: 400 },
];

export function fontById(id: string): FontMeta {
  return FONTS.find((f) => f.id === id) ?? FONTS[0];
}

/** Iconen als paden in een 24×24 viewBox. Zelf getekend, vrij te gebruiken. */
export const ICONS: Record<string, { label: string; path: string }> = {
  heart: { label: "Hart", path: "M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3.1 1.7-1.9 3.2-3.1 5.3-3.1 3.7 0 5.8 3.8 4.3 7.3C19.5 16.4 12 21 12 21z" },
  star: { label: "Ster", path: "M12 2.5l2.9 6.2 6.6.7-4.9 4.5 1.4 6.6L12 17.2l-5.9 3.3 1.4-6.6-4.9-4.5 6.6-.7z" },
  leaf: { label: "Blad", path: "M20.5 3.5C11 3.5 4 8.5 4 15.5c0 1.6.4 3 1 4.2C7 14 11 10.5 16 8.5c-4 2.6-7.4 6.5-9.2 11.3 1.2.5 2.4.7 3.7.7 6.6 0 10-6.3 10-17z" },
  paw: { label: "Pootje", path: "M12 12.5c-3 0-6 3.3-6 5.6 0 1.6 1.3 2.4 2.8 2.4 1.3 0 2-.7 3.2-.7s1.9.7 3.2.7c1.5 0 2.8-.8 2.8-2.4 0-2.3-3-5.6-6-5.6zM6.2 11.6c1.3-.4 1.8-2.1 1.2-3.8S5.3 5.1 4 5.5s-1.8 2.1-1.2 3.8 2.1 2.7 3.4 2.3zm11.6 0c1.3.4 2.8-.6 3.4-2.3s.1-3.4-1.2-3.8-2.8.6-3.4 2.3-.1 3.4 1.2 3.8zM9.4 8c1.5 0 2.4-1.6 2.2-3.5S10.2 1.2 8.8 1.4 6.7 3 7 4.9 8 8 9.4 8zm5.2 0c1.4 0 2.6-1.3 2.4-3.1s-1.4-3.4-2.8-3.5-2.6 1.5-2.4 3.3S13.1 8 14.6 8z" },
  house: { label: "Huis", path: "M12 3l9 7.6-1.3 1.5-1.2-1V20h-5v-5.5h-3V20h-5v-8.9l-1.2 1L2.9 10.6z" },
  sparkle: { label: "Glinstering", path: "M12 2c.6 4.6 2.6 6.9 7.5 7.5v1c-4.9.6-6.9 2.9-7.5 7.5h-1c-.6-4.6-2.6-6.9-7.5-7.5v-1C8.4 8.9 10.4 6.6 11 2zM19 15c.3 2.2 1.3 3.2 3.5 3.5v.6c-2.2.3-3.2 1.3-3.5 3.5h-.6c-.3-2.2-1.3-3.2-3.5-3.5v-.6c2.2-.3 3.2-1.3 3.5-3.5z" },
  moon: { label: "Maan", path: "M14.5 2.5A9.5 9.5 0 1021.5 15 7.8 7.8 0 0114.5 2.5z" },
  mountain: { label: "Bergen", path: "M1.5 20L8.5 7l3.6 6.6L15 9l7.5 11z" },
  flower: { label: "Bloem", path: "M12 8.2a3 3 0 110-.1zm0-6.2c1.8 0 3 1.6 3 3.6 1.7-1 3.7-.9 4.6.6.9 1.5 0 3.4-1.7 4.3 1.7.9 2.6 2.8 1.7 4.3-.9 1.5-2.9 1.6-4.6.6 0 2-1.2 3.6-3 3.6s-3-1.6-3-3.6c-1.7 1-3.7.9-4.6-.6-.9-1.5 0-3.4 1.7-4.3C4.4 9.5 3.5 7.6 4.4 6.1c.9-1.5 2.9-1.6 4.6-.6 0-2 1.2-3.5 3-3.5zm0 7a2.3 2.3 0 100 4.6 2.3 2.3 0 000-4.6zM11.3 18h1.4v4h-1.4z" },
  rings: { label: "Ringen", path: "M8.5 7.5a6.5 6.5 0 104.6 11.1 6.5 6.5 0 01-1.3-1.6 4.7 4.7 0 11.1-7.5 6.4 6.4 0 011.3-1.5A6.5 6.5 0 008.5 7.5zm7 0a6.5 6.5 0 100 13 6.5 6.5 0 000-13zm0 1.8a4.7 4.7 0 110 9.4 4.7 4.7 0 010-9.4zM10.5 2h5l-1 2.5h-3z" },
  wave: { label: "Golf", path: "M2 13c2.5 0 2.5-2.5 5-2.5S9.5 13 12 13s2.5-2.5 5-2.5 2.5 2.5 5 2.5v2.2c-2.5 0-2.5-2.5-5-2.5s-2.5 2.5-5 2.5-2.5-2.5-5-2.5-2.5 2.5-5 2.5z" },
  sun: { label: "Zon", path: "M12 7a5 5 0 110 10 5 5 0 010-10zM11 1h2v3.5h-2zm0 18.5h2V23h-2zM1 11h3.5v2H1zm18.5 0H23v2h-3.5zM4.2 5.6l1.4-1.4 2.5 2.5-1.4 1.4zm11.7 11.7l1.4-1.4 2.5 2.5-1.4 1.4zM4.2 18.4l2.5-2.5 1.4 1.4-2.5 2.5zM15.9 6.7l2.5-2.5 1.4 1.4-2.5 2.5z" },
  tree: { label: "Kerstboom", path: "M12 1.5l5 6.5h-2.5l4.5 6h-2.8l4.3 5.5H13.5V23h-3v-3.5H3.5L7.8 14H5l4.5-6H7z" },
  baby: { label: "Rammelaar", path: "M14.5 2a6 6 0 11-4.2 10.3L4.6 18l1.4 1.4-1.4 1.4-1.4-1.4L2 20.6.6 19.2l1.2-1.2 7.1-7.1A6 6 0 0114.5 2zm0 2.2a3.8 3.8 0 100 7.6 3.8 3.8 0 000-7.6z" },
};

export interface Template {
  id: string;
  label: string;
  /** Elementen relatief aan het gravuregebied: x,y in 0..1, grootte als fractie van gebiedshoogte */
  build: (area: { x: number; y: number; w: number; h: number }) => NewElement[];
}

const t = (
  text: string,
  font: string,
  rx: number,
  ry: number,
  rsize: number,
  area: { x: number; y: number; w: number; h: number },
): NewElement => ({
  type: "text",
  text,
  font,
  x: area.x + area.w * rx,
  y: area.y + area.h * ry,
  sizeMm: Math.max(3, Math.round(area.h * rsize * 10) / 10),
  rotation: 0,
  align: "middle",
});

export const TEMPLATES: Template[] = [
  {
    id: "naam-datum",
    label: "Naam & datum",
    build: (a) => [t("Sanne & Joris", "greatvibes", 0.5, 0.42, 0.2, a), t("12 · 06 · 2026", "dmsans", 0.5, 0.72, 0.07, a)],
  },
  {
    id: "familie",
    label: "Familie",
    build: (a) => [
      t("Familie", "caveat", 0.5, 0.28, 0.12, a),
      t("DE VRIES", "josefin", 0.5, 0.55, 0.18, a),
      { type: "icon", icon: "heart", x: a.x + a.w * 0.5, y: a.y + a.h * 0.82, sizeMm: Math.max(4, a.h * 0.12), rotation: 0 },
    ],
  },
  {
    id: "quote",
    label: "Quote",
    build: (a) => [t("Thuis is waar", "cormorant", 0.5, 0.36, 0.13, a), t("ons verhaal begint", "cormorant", 0.5, 0.6, 0.13, a)],
  },
  {
    id: "monogram",
    label: "Monogram",
    build: (a) => [
      t("L", "fraunces", 0.5, 0.48, 0.4, a),
      t("SINDS 2026", "dmsans", 0.5, 0.85, 0.06, a),
    ],
  },
  {
    id: "huisdier",
    label: "Huisdier",
    build: (a) => [
      { type: "icon", icon: "paw", x: a.x + a.w * 0.5, y: a.y + a.h * 0.3, sizeMm: Math.max(5, a.h * 0.26), rotation: 0 },
      t("Bobbie", "caveat", 0.5, 0.7, 0.22, a),
    ],
  },
];

