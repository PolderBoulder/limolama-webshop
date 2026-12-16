"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Material, PricingSettings, Product } from "@/lib/types";
import { unitPrice, formatEuro } from "@/lib/pricing";
import { COLLECTIONS } from "@/lib/catalog-data";
import { productSvg } from "./ProductVisual";
import { useCart } from "./CartProvider";
import { IconTruck } from "./Icons";

export default function ProductConfigurator({ product, materials, settings, shipDate }: { product: Product; materials: Material[]; settings: PricingSettings; shipDate: string }) {
  const [mat, setMat] = useState(product.materials[0].materialSlug);
  const [sizeId, setSizeId] = useState(product.sizes[0].id);
  const [view, setView] = useState<"design" | "detail" | "blank">("design");
  const [qty, setQty] = useState(1);
  const [showSticky, setShowSticky] = useState(false);
  const ctaRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const cart = useCart();
  const size = product.sizes.find((s) => s.id === sizeId)!;
  const material = materials.find((m) => m.slug === mat)!;
  const price = unitPrice(product, mat, sizeId, null, settings).unitCents;

  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const svgs = useMemo(() => ({
    design: productSvg(product, materials, { materialSlug: mat, sizeId, uid: "pdp-d" }),
    detail: productSvg(product, materials, { materialSlug: mat, sizeId, uid: "pdp-z", pad: -Math.min(size.widthMm, size.heightMm) * 0.22 }),
    blank: productSvg(product, materials, { materialSlug: mat, sizeId, elements: [], uid: "pdp-b" }),
  }), [product, materials, mat, sizeId, size]);

  const personalizeHref = `/ontwerp/${product.slug}?materiaal=${mat}&maat=${sizeId}`;
  const primary = product.personalizable ? (
    <Link href={personalizeHref} className="btn btn-accent btn-block">Personaliseer dit product</Link>
  ) : (
    <button className="btn btn-accent btn-block" onClick={() => { cart.add({ productSlug: product.slug, productName: product.name, materialSlug: mat, sizeId, qty, design: null, unitCents: price }); router.push("/winkelwagen"); }}>In winkelwagen</button>
  );

  return (
    <>
      <div className="pdp-gallery">
        <div className="pdp-stage" aria-live="polite" dangerouslySetInnerHTML={{ __html: svgs[view] }} />
        <div className="pdp-thumbs" role="group" aria-label="Aanzichten">
          {(["design", "detail", "blank"] as const).map((v) => (
            <button key={v} aria-pressed={view === v} onClick={() => setView(v)} aria-label={v === "design" ? "Met voorbeeldtekst" : v === "detail" ? "Detail van de gravure" : "Zonder personalisatie"} dangerouslySetInnerHTML={{ __html: svgs[v] }} />
          ))}
        </div>
        <p className="muted" style={{ fontSize: "var(--fs-xs)", marginTop: "var(--s3)" }}>Indicatieve weergave. Natuurlijke materialen hebben kleine verschillen in kleur en nerf; dat maakt elk stuk uniek.</p>
      </div>
      <div className="pdp-info">
        <nav className="breadcrumbs" aria-label="Kruimelpad"><ol><li><Link href="/shop">Shop</Link></li><li><Link href={`/shop?collectie=${product.collection}`}>{COLLECTIONS.find((c) => c.slug === product.collection)?.name ?? product.collection}</Link></li></ol></nav>
        <h1>{product.name}</h1>
        <p className="lead" style={{ marginBottom: 0 }}>{product.short}</p>
        <div className="pdp-price">
          <span>{formatEuro(price)}</span>
          <small>incl. btw{product.personalizable ? " · inclusief personalisatie tot " + settings.includedElements + " elementen" : ""}</small>
          {product.isDemoPrice && <span className="tag tag-demo">Demoprijs</span>}
        </div>
        <fieldset className="option-group">
          <legend>Materiaal: <span className="muted" style={{ fontWeight: 400 }}>{material.name}</span></legend>
          <div className="chips">
            {product.materials.map((m) => {
              const mm = materials.find((x) => x.slug === m.materialSlug)!;
              return (
                <button key={m.materialSlug} type="button" className="chip" aria-pressed={mat === m.materialSlug} onClick={() => setMat(m.materialSlug)}>
                  <span className="swatch" style={{ background: mm.colorHex }} />{mm.name}{m.priceDeltaCents ? <span className="muted" style={{ color: "inherit", opacity: .75 }}> {m.priceDeltaCents > 0 ? "+" : "−"}{formatEuro(Math.abs(m.priceDeltaCents))}</span> : null}
                </button>
              );
            })}
          </div>
        </fieldset>
        {product.sizes.length > 1 ? (
          <fieldset className="option-group">
            <legend>Afmeting</legend>
            <div className="chips">
              {product.sizes.map((s) => <button key={s.id} type="button" className="chip" aria-pressed={sizeId === s.id} onClick={() => setSizeId(s.id)}>{s.label}{s.priceDeltaCents ? ` +${formatEuro(s.priceDeltaCents)}` : ""}</button>)}
            </div>
          </fieldset>
        ) : (
          <p style={{ fontSize: "var(--fs-sm)" }}><strong>Afmeting:</strong> {size.label}</p>
        )}
        {!product.personalizable && (
          <div className="field" style={{ maxWidth: 160 }}>
            <label htmlFor="qty">Aantal</label>
            <input id="qty" type="number" min={1} max={500} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} />
          </div>
        )}
        <div ref={ctaRef}>{primary}</div>
        <div className="delivery"><IconTruck /><span>Vandaag besteld, <strong>verwacht verzonden op {shipDate}</strong>. Gratis bezorging vanaf {formatEuro(settings.shippingMethods[0].freeFromCents ?? 0)}.</span></div>
        <p style={{ marginTop: "var(--s5)" }}>{product.description}</p>
        <details className="acc"><summary>Wat kun je personaliseren?</summary><div>Tekst (maximaal {product.maxChars} tekens), lettertype, grootte en positie, iconen{product.collection === "zakelijk" || product.productType === "fotoproduct" ? ", je eigen logo of foto" : " en je eigen afbeelding"}. Gravuregebied: {size.engraveWmm / 10} × {size.engraveHmm / 10} cm.</div></details>
        <details className="acc"><summary>Materiaal en onderhoud</summary><div><p>{material.description}</p><p>{product.care || material.care}</p></div></details>
        <details className="acc"><summary>Verzending en retour</summary><div>Wij maken elk product op bestelling. Productietijd: {product.productionDays} werkdagen, daarna 1–2 werkdagen bezorging in Nederland. Persoonlijk gemaakte producten kun je niet retourneren, tenzij er iets mis is; dan lossen we het op. <Link href="/verzending-en-retourneren">Meer over verzending en retour</Link>.</div></details>
        {product.restrictions && <details className="acc"><summary>Goed om te weten</summary><div>{product.restrictions}</div></details>}
      </div>
      <div className={`sticky-buy${showSticky ? " show" : ""}`} aria-hidden={!showSticky}>
        <div><strong>{formatEuro(price)}</strong><br /><small className="muted">{material.name} · {size.label}</small></div>
        <div style={{ flex: "0 0 auto", minWidth: 200 }}>{primary}</div>
      </div>
    </>
  );
}

