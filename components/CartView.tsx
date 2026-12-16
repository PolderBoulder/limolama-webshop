"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Material, Product } from "@/lib/types";
import { useCart } from "./CartProvider";
import { productSvg } from "./ProductVisual";
import { formatEuro } from "@/lib/pricing";

export function designSummary(item: { design: { elements: { type: string; text?: string }[] } | null }) {
  if (!item.design) return "";
  const texts = item.design.elements.filter((e) => e.type === "text").map((e) => e.text).filter(Boolean);
  const other = item.design.elements.length - texts.length;
  return [texts.length ? `“${texts.join(" · ")}”` : "", other ? `+ ${other} ${other === 1 ? "afbeelding/icoon" : "afbeeldingen/iconen"}` : ""].filter(Boolean).join(" ");
}

export default function CartView({ products, materials, freeFrom }: { products: Product[]; materials: Material[]; freeFrom: number | null }) {
  const cart = useCart();
  const [server, setServer] = useState<{ lines: { lineCents: number; tierPct: number }[]; totals: { subtotalCents: number } } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const valid = cart.items.filter((i) => products.some((p) => p.slug === i.productSlug));

  useEffect(() => {
    if (!cart.ready || !valid.length) { setServer(null); return; }
    const ctrl = new AbortController();
    fetch("/api/quote", { method: "POST", signal: ctrl.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines: valid, shippingMethod: "standaard" }) })
      .then(async (r) => { const j = await r.json(); if (!r.ok) { setError(j.error); setServer(null); } else { setError(null); setServer(j); } })
      .catch(() => {});
    return () => ctrl.abort();
  }, [cart.items, cart.ready]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!cart.ready) return <p className="muted">Winkelwagen laden…</p>;
  if (!valid.length) return (
    <div className="empty">
      <h2 style={{ fontSize: "var(--fs-xl)" }}>Je winkelwagen is nog leeg</h2>
      <p className="muted">Tijd om iets persoonlijks te maken.</p>
      <div className="row" style={{ justifyContent: "center" }}><Link href="/shop" className="btn">Naar de shop</Link><Link href="/mijn-ontwerpen" className="btn btn-ghost">Mijn ontwerpen</Link></div>
    </div>
  );

  const subtotal = server?.totals.subtotalCents ?? valid.reduce((n, i) => n + i.unitCents * i.qty, 0);
  return (
    <div className="checkout-grid" style={{ paddingTop: 0 }}>
      <div>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        {valid.map((item, idx) => {
          const p = products.find((x) => x.slug === item.productSlug)!;
          const mat = materials.find((m) => m.slug === item.materialSlug);
          const size = p.sizes.find((s) => s.id === item.sizeId);
          const line = server?.lines[idx];
          return (
            <div className="cart-line" key={item.id}>
              <div className="thumb" dangerouslySetInnerHTML={{ __html: productSvg(p, materials, { materialSlug: item.materialSlug, sizeId: item.sizeId, elements: item.design?.elements ?? undefined, uid: `cart${idx}` }) }} />
              <div>
                <h3 style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-md)", fontWeight: 600, marginBottom: 2 }}><Link href={`/shop/${p.slug}`} style={{ textDecoration: "none" }}>{p.name}</Link></h3>
                <p className="muted" style={{ fontSize: "var(--fs-sm)", marginBottom: 4 }}>{mat?.name} · {size?.label}</p>
                {item.design && <p style={{ fontSize: "var(--fs-sm)", marginBottom: 8 }}>{designSummary(item)}</p>}
                <div className="row">
                  <div className="qty">
                    <button onClick={() => cart.update(item.id, { qty: Math.max(1, item.qty - 1) })} aria-label={`Eén ${p.name} minder`}>−</button>
                    <input type="number" min={1} max={500} value={item.qty} aria-label={`Aantal ${p.name}`} onChange={(e) => cart.update(item.id, { qty: Math.min(500, Math.max(1, Number(e.target.value) || 1)) })} />
                    <button onClick={() => cart.update(item.id, { qty: Math.min(500, item.qty + 1) })} aria-label={`Eén ${p.name} meer`}>+</button>
                  </div>
                  {item.design && <Link href={`/ontwerp/${p.slug}?item=${item.id}`} className="btn btn-sm btn-ghost">Ontwerp aanpassen</Link>}
                  {item.design && <button className="btn btn-sm btn-ghost" onClick={() => cart.add({ ...item, qty: 1 })}>Nog een, ander ontwerp</button>}
                  <button className="btn btn-sm btn-ghost" onClick={() => cart.remove(item.id)} style={{ borderColor: "transparent" }}>Verwijder</button>
                </div>
                {line && line.tierPct > 0 && <p className="hint" style={{ color: "var(--success)" }}>Staffelkorting {line.tierPct}% toegepast</p>}
              </div>
              <strong>{formatEuro(line?.lineCents ?? item.unitCents * item.qty)}</strong>
            </div>
          );
        })}
      </div>
      <aside className="summary" aria-label="Overzicht">
        <dl>
          <dt>Subtotaal</dt><dd>{formatEuro(subtotal)}</dd>
          <dt>Verzending</dt><dd>{freeFrom != null && subtotal >= freeFrom ? "Gratis" : "Berekend bij afrekenen"}</dd>
        </dl>
        {freeFrom != null && subtotal < freeFrom && <p className="hint" style={{ marginBottom: "var(--s3)" }}>Nog {formatEuro(freeFrom - subtotal)} tot gratis standaardbezorging.</p>}
        <Link href="/afrekenen" className="btn btn-accent btn-block" aria-disabled={!!error} onClick={(e) => { if (error) e.preventDefault(); }}>Naar afrekenen</Link>
        <p className="hint" style={{ textAlign: "center", marginTop: "var(--s3)" }}>Geen account nodig · Prijzen incl. btw</p>
      </aside>
    </div>
  );
}
