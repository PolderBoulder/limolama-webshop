"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Material, PricingSettings, Product } from "@/lib/types";
import { useCart } from "./CartProvider";
import { productSvg } from "./ProductVisual";
import { designSummary } from "./CartView";
import { formatEuro, type OrderTotals } from "@/lib/pricing";

export default function Checkout({ products, materials, settings, demoPayments }: { products: Product[]; materials: Material[]; settings: PricingSettings; demoPayments: boolean }) {
  const cart = useCart();
  const items = cart.items.filter((i) => products.some((p) => p.slug === i.productSlug));
  const [f, setF] = useState({ email: "", name: "", phone: "", street: "", postcode: "", city: "", country: "NL", company: "", vatNumber: "", reference: "", giftMessage: "", desiredDate: "" });
  const [business, setBusiness] = useState(false);
  const [gift, setGift] = useState(false);
  const [giftWrap, setGiftWrap] = useState(false);
  const [shipping, setShipping] = useState(settings.shippingMethods[0].id);
  const [codeInput, setCodeInput] = useState("");
  const [code, setCode] = useState("");
  const [terms, setTerms] = useState(false);
  const [confirmDesigns, setConfirmDesigns] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [totals, setTotals] = useState<OrderTotals | null>(null);
  const [shipDate, setShipDate] = useState("");
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [error, setError] = useState<{ message: string; field?: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!cart.ready || !items.length) return;
    const ctrl = new AbortController();
    fetch("/api/quote", { method: "POST", signal: ctrl.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines: items, shippingMethod: shipping, giftWrap: gift && giftWrap, discountCode: code || undefined }) })
      .then(async (r) => { const j = await r.json(); if (r.ok) { setTotals(j.totals); setShipDate(j.shipDate); setQuoteError(null); } else setQuoteError(j.error); })
      .catch(() => {});
    return () => ctrl.abort();
  }, [cart.ready, cart.items, shipping, gift, giftWrap, code]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!cart.ready) return <p className="container muted">Laden…</p>;
  if (!items.length) return <div className="container section empty"><h1 style={{ fontSize: "var(--fs-xl)" }}>Je winkelwagen is leeg</h1><Link href="/shop" className="btn">Naar de shop</Link></div>;

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const inv = (field: string) => (error?.field === field ? { "aria-invalid": true as const, "aria-describedby": "checkout-error" } : {});
  const pickup = shipping === "afhalen";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const r = await fetch("/api/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: items, email: f.email, name: f.name, phone: f.phone,
          address: { street: f.street, postcode: f.postcode, city: f.city, country: f.country },
          business: business ? { company: f.company, vatNumber: f.vatNumber, reference: f.reference } : null,
          shippingMethod: shipping, giftMessage: gift ? f.giftMessage : "", giftWrap: gift && giftWrap, discountCode: code || undefined,
          marketingConsent: marketing, termsAccepted: terms, designsConfirmed: confirmDesigns, desiredDate: f.desiredDate,
        }),
      });
      const j = await r.json();
      if (!r.ok) { setError({ message: j.error, field: j.field }); setBusy(false); document.getElementById("checkout-error")?.focus(); return; }
      window.location.href = j.redirect;
    } catch {
      setError({ message: "Geen verbinding. Controleer je internet en probeer opnieuw." }); setBusy(false);
    }
  };

  return (
    <form className="container checkout-grid" onSubmit={submit} noValidate>
      <div>
        <div className="page-head" style={{ padding: "var(--s5) 0" }}><h1 style={{ fontSize: "var(--fs-2xl)" }}>Afrekenen</h1><p className="muted">Geen account nodig. Je ontvangt je bevestiging per e-mail.</p></div>
        {error && <div className="alert alert-error" role="alert" id="checkout-error" tabIndex={-1}>{error.message}</div>}

        <section className="checkout-step" aria-labelledby="s1">
          <h2 id="s1"><span className="n">1</span>Jouw gegevens</h2>
          <div className="field"><label htmlFor="email">E-mailadres</label><input id="email" type="email" autoComplete="email" required value={f.email} onChange={set("email")} {...inv("email")} /><p className="hint">Voor je orderbevestiging en track &amp; trace.</p></div>
          <div className="field-row">
            <div className="field"><label htmlFor="name">Naam</label><input id="name" type="text" autoComplete="name" required value={f.name} onChange={set("name")} {...inv("name")} /></div>
            <div className="field"><label htmlFor="phone">Telefoon <span className="muted" style={{ fontWeight: 400 }}>(optioneel)</span></label><input id="phone" type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} /></div>
          </div>
          <label className="check"><input type="checkbox" checked={business} onChange={(e) => setBusiness(e.target.checked)} />Ik bestel zakelijk (factuur op bedrijfsnaam)</label>
          {business && (
            <div style={{ marginTop: "var(--s4)" }}>
              <div className="field"><label htmlFor="company">Bedrijfsnaam</label><input id="company" type="text" autoComplete="organization" value={f.company} onChange={set("company")} /></div>
              <div className="field-row">
                <div className="field"><label htmlFor="vat">Btw-nummer <span className="muted" style={{ fontWeight: 400 }}>(optioneel)</span></label><input id="vat" type="text" value={f.vatNumber} onChange={set("vatNumber")} /></div>
                <div className="field"><label htmlFor="ref">Referentie / PO <span className="muted" style={{ fontWeight: 400 }}>(optioneel)</span></label><input id="ref" type="text" value={f.reference} onChange={set("reference")} /></div>
              </div>
            </div>
          )}
        </section>

        <section className="checkout-step" aria-labelledby="s2">
          <h2 id="s2"><span className="n">2</span>Bezorging</h2>
          <div role="radiogroup" aria-labelledby="s2">
            {settings.shippingMethods.map((m) => {
              const free = m.freeFromCents != null && totals && totals.subtotalCents - totals.discountCents >= m.freeFromCents;
              return (
                <label key={m.id} className="option-card">
                  <input type="radio" name="shipping" value={m.id} checked={shipping === m.id} onChange={() => setShipping(m.id)} />
                  <span><strong>{m.label}</strong><br /><span className="muted" style={{ fontSize: "var(--fs-sm)" }}>{m.description}</span></span>
                  <span className="price">{m.priceCents === 0 || free ? "Gratis" : formatEuro(m.priceCents)}</span>
                </label>
              );
            })}
          </div>
          {!pickup && (
            <div style={{ marginTop: "var(--s4)" }}>
              <div className="field"><label htmlFor="street">Straat en huisnummer</label><input id="street" type="text" autoComplete="street-address" value={f.street} onChange={set("street")} {...inv("street")} /></div>
              <div className="field-row">
                <div className="field"><label htmlFor="postcode">Postcode</label><input id="postcode" type="text" autoComplete="postal-code" value={f.postcode} onChange={set("postcode")} {...inv("postcode")} /></div>
                <div className="field"><label htmlFor="city">Plaats</label><input id="city" type="text" autoComplete="address-level2" value={f.city} onChange={set("city")} {...inv("city")} /></div>
              </div>
              <div className="field"><label htmlFor="country">Land</label><select id="country" autoComplete="country" value={f.country} onChange={set("country")} {...inv("country")}><option value="NL">Nederland</option><option value="BE">België</option></select></div>
            </div>
          )}
          <div className="field" style={{ maxWidth: 260 }}><label htmlFor="desired">Gewenste leverdatum <span className="muted" style={{ fontWeight: 400 }}>(optioneel)</span></label><input id="desired" type="date" value={f.desiredDate} onChange={set("desiredDate")} /><p className="hint">Verwachte verzending: {shipDate || "…"}</p></div>
          <label className="check"><input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} />Het is een cadeau</label>
          {gift && (
            <div style={{ marginTop: "var(--s4)" }}>
              <div className="field"><label htmlFor="giftmsg">Cadeaubericht <span className="muted" style={{ fontWeight: 400 }}>(we leggen een kaartje bij, zonder prijzen)</span></label><textarea id="giftmsg" maxLength={300} value={f.giftMessage} onChange={set("giftMessage")} /></div>
              <label className="check"><input type="checkbox" checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} />Cadeauverpakking (+{formatEuro(settings.giftWrapCents)})</label>
            </div>
          )}
        </section>

        <section className="checkout-step" aria-labelledby="s3">
          <h2 id="s3"><span className="n">3</span>Controleer je ontwerp</h2>
          <p className="muted" style={{ fontSize: "var(--fs-sm)" }}>Wij maken precies wat je hier ziet. Controleer spelling, namen en datums goed.</p>
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "var(--s3)" }}>
            {items.map((it, i) => {
              const p = products.find((x) => x.slug === it.productSlug)!;
              return (
                <figure key={it.id} style={{ margin: 0 }}>
                  <div style={{ background: "var(--linen-2)", borderRadius: "var(--radius-sm)", padding: 12, aspectRatio: "1", display: "grid", placeItems: "center" }} dangerouslySetInnerHTML={{ __html: productSvg(p, materials, { materialSlug: it.materialSlug, sizeId: it.sizeId, elements: it.design?.elements, uid: `rv${i}` }) }} />
                  <figcaption style={{ fontSize: "var(--fs-xs)", marginTop: 6 }}><strong>{it.qty}× {p.name}</strong><br />{designSummary(it)}{it.design && <> · <Link href={`/ontwerp/${p.slug}?item=${it.id}`}>aanpassen</Link></>}</figcaption>
                </figure>
              );
            })}
          </div>
          <label className="check" style={{ marginTop: "var(--s4)" }}><input type="checkbox" checked={confirmDesigns} onChange={(e) => setConfirmDesigns(e.target.checked)} {...inv("designs")} />Ik heb mijn ontwerp(en) gecontroleerd. Ik begrijp dat persoonlijk gemaakte producten niet geretourneerd kunnen worden, tenzij ze niet kloppen met mijn bestelling of beschadigd zijn.</label>
        </section>

        <section className="checkout-step" aria-labelledby="s4">
          <h2 id="s4"><span className="n">4</span>Betalen</h2>
          <p style={{ fontSize: "var(--fs-sm)" }}>Je betaalt veilig via onze betaalprovider. Wij slaan geen betaalgegevens op.</p>
          <div className="pay-logos" aria-label="Betaalmethoden"><span>iDEAL | Wero</span><span>Bancontact</span><span>Creditcard</span><span>Apple Pay</span><span>Google Pay</span><span>PayPal</span></div>
          {demoPayments && <p className="concept-note" style={{ marginTop: "var(--s4)", marginBottom: 0 }}>Demo: je gaat naar een testbetaalpagina. Er wordt niets afgeschreven.</p>}
          <label className="check" style={{ marginTop: "var(--s4)" }}><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} {...inv("terms")} /><span>Ik ga akkoord met de <Link href="/algemene-voorwaarden" target="_blank">algemene voorwaarden</Link> en heb de <Link href="/privacy" target="_blank">privacyverklaring</Link> gelezen.</span></label>
          <label className="check" style={{ marginTop: "var(--s3)" }}><input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />Stuur mij af en toe inspiratie en aanbiedingen per e-mail (kan altijd uit).</label>
        </section>
      </div>

      <aside className="summary" aria-label="Besteloverzicht" style={{ marginTop: "var(--s5)" }}>
        <h2 style={{ fontSize: "var(--fs-lg)" }}>Overzicht</h2>
        <ul style={{ listStyle: "none", padding: 0, margin: "0 0 var(--s4)", fontSize: "var(--fs-sm)" }}>
          {items.map((it) => <li key={it.id} style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 4 }}><span>{it.qty}× {it.productName}</span></li>)}
        </ul>
        <div className="row" style={{ marginBottom: "var(--s4)", flexWrap: "nowrap" }}>
          <label htmlFor="code" className="sr-only">Kortingscode</label>
          <input id="code" type="text" placeholder="Kortingscode" value={codeInput} onChange={(e) => setCodeInput(e.target.value)} style={{ minHeight: 42 }} {...inv("discount")} />
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => setCode(codeInput.trim())}>Toepassen</button>
        </div>
        {code && totals?.discountError && <p className="error-text" role="alert">{totals.discountError}</p>}
        {quoteError && <p className="error-text" role="alert">{quoteError}</p>}
        {totals ? (
          <dl aria-live="polite">
            <dt>Subtotaal</dt><dd>{formatEuro(totals.subtotalCents)}</dd>
            {totals.discountCents > 0 && (<><dt>Korting ({code.toUpperCase()})</dt><dd>−{formatEuro(totals.discountCents)}</dd></>)}
            {totals.giftWrapCents > 0 && (<><dt>Cadeauverpakking</dt><dd>{formatEuro(totals.giftWrapCents)}</dd></>)}
            <dt>Verzending</dt><dd>{totals.shippingCents ? formatEuro(totals.shippingCents) : "Gratis"}</dd>
            <dt className="total">Totaal</dt><dd className="total">{formatEuro(totals.totalCents)}</dd>
            <dt className="muted">Waarvan btw (21%)</dt><dd className="muted">{formatEuro(totals.vatCents)}</dd>
          </dl>
        ) : <p className="muted">Totaal berekenen…</p>}
        <button type="submit" className="btn btn-accent btn-block" disabled={busy || !totals || !!quoteError}>{busy ? "Even geduld…" : `Bestellen en betalen${totals ? ` · ${formatEuro(totals.totalCents)}` : ""}`}</button>
        <p className="hint" style={{ textAlign: "center", marginTop: "var(--s3)" }}>Alle prijzen incl. btw. Je betaalt pas na deze stap.</p>
      </aside>
    </form>
  );
}
