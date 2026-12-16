"use client";
import { useState } from "react";
import Link from "next/link";
import type { Material, Product } from "@/lib/types";
import { productSvg } from "./ProductVisual";
import { sampleElements } from "@/lib/render";

/** Interactieve introductie van de studio op de homepage. */
export default function MiniStudio({ product, materials }: { product: Product; materials: Material[] }) {
  const [text, setText] = useState("Sanne & Joris");
  const [mat, setMat] = useState(product.materials[0].materialSlug);
  const size = product.sizes[0];
  const els = sampleElements({ ...product, sampleText: text || " ", sampleSubText: "PROOST · 2026" }, size).map((e) => (e.type === "text" && e.id === "s1" ? { ...e, font: "greatvibes", sizeMm: Math.min(e.sizeMm * 1.25, 46) } : e));
  const svg = productSvg(product, materials, { materialSlug: mat, elements: els, uid: "mini" });
  return (
    <div className="grid grid-2" style={{ alignItems: "center", gap: "var(--s7)" }}>
      <div style={{ background: "var(--linen-2)", borderRadius: "var(--radius-lg)", padding: "8%", aspectRatio: "4/3", display: "grid", placeItems: "center" }} aria-live="polite" dangerouslySetInnerHTML={{ __html: svg }} />
      <div>
        <span className="eyebrow">Probeer het meteen</span>
        <h2>Typ een naam. Zie het direct.</h2>
        <p className="lead">Zo werkt onze ontwerpstudio: wat je typt, zie je meteen op het product.</p>
        <div className="field" style={{ maxWidth: 380 }}>
          <label htmlFor="mini-text">Jouw tekst</label>
          <input id="mini-text" type="text" value={text} maxLength={22} onChange={(e) => setText(e.target.value)} />
        </div>
        <div className="chips" role="group" aria-label="Kies hout" style={{ marginBottom: "var(--s5)" }}>
          {product.materials.map((m) => {
            const mm = materials.find((x) => x.slug === m.materialSlug)!;
            return <button key={m.materialSlug} type="button" className="chip" aria-pressed={mat === m.materialSlug} onClick={() => setMat(m.materialSlug)}><span className="swatch" style={{ background: mm.colorHex }} />{mm.name}</button>;
          })}
        </div>
        <Link className="btn btn-accent" href={`/ontwerp/${product.slug}?materiaal=${mat}&tekst=${encodeURIComponent(text)}`}>Verder ontwerpen</Link>
      </div>
    </div>
  );
}
