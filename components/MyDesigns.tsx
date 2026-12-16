"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Material, Product } from "@/lib/types";
import { deleteDesign, loadDesigns, saveDesign, uid, useCart, type SavedDesign } from "./CartProvider";
import { productSvg } from "./ProductVisual";
import { unitPrice, formatEuro } from "@/lib/pricing";
import type { PricingSettings } from "@/lib/types";

export default function MyDesigns({ products, materials, settings }: { products: Product[]; materials: Material[]; settings: PricingSettings }) {
  const [list, setList] = useState<SavedDesign[] | null>(null);
  const cart = useCart();
  useEffect(() => setList(loadDesigns()), []);
  if (!list) return <p className="muted">Laden…</p>;
  if (!list.length) return <div className="empty"><h2 style={{ fontSize: "var(--fs-xl)" }}>Nog geen opgeslagen ontwerpen</h2><p className="muted">In de ontwerpstudio kun je elk ontwerp bewaren om later af te maken of opnieuw te bestellen.</p><Link href="/ontwerp" className="btn">Begin met ontwerpen</Link></div>;
  return (
    <div className="grid grid-3">
      {list.map((d) => {
        const p = products.find((x) => x.slug === d.productSlug);
        if (!p) return null;
        const price = unitPrice(p, d.design.materialSlug, d.design.sizeId, d.design, settings).unitCents;
        return (
          <article key={d.id} className="card" style={{ padding: "var(--s4)" }}>
            <div style={{ background: "var(--linen-2)", borderRadius: "var(--radius-sm)", padding: 16, aspectRatio: "4/3", display: "grid", placeItems: "center" }} dangerouslySetInnerHTML={{ __html: productSvg(p, materials, { materialSlug: d.design.materialSlug, sizeId: d.design.sizeId, elements: d.design.elements, uid: `my${d.id.slice(0, 8)}` }) }} />
            <h2 style={{ fontSize: "var(--fs-md)", fontFamily: "var(--font-body)", fontWeight: 600, margin: "var(--s3) 0 2px" }}>{d.name}</h2>
            <p className="muted" style={{ fontSize: "var(--fs-xs)" }}>{p.name} · {formatEuro(price)} · {new Date(d.updatedAt).toLocaleDateString("nl-NL")}</p>
            <div className="row">
              <Link href={`/ontwerp/${p.slug}?ontwerp=${d.id}`} className="btn btn-sm">Aanpassen</Link>
              <button className="btn btn-sm btn-accent" onClick={() => { cart.add({ productSlug: p.slug, productName: p.name, materialSlug: d.design.materialSlug, sizeId: d.design.sizeId, qty: 1, design: d.design, unitCents: price }); location.href = "/winkelwagen"; }}>(Opnieuw) bestellen</button>
              <button className="btn btn-sm btn-ghost" onClick={() => { saveDesign({ ...d, id: uid(), name: `${d.name} (kopie)` }); setList(loadDesigns()); }}>Dupliceer</button>
              <button className="btn btn-sm btn-ghost" style={{ borderColor: "transparent" }} onClick={() => { deleteDesign(d.id); setList(loadDesigns()); }}>Verwijder</button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
