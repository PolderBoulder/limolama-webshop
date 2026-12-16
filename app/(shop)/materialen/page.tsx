import type { Metadata } from "next";
import Link from "next/link";
import { getMaterials, getProducts } from "@/lib/catalog";
import { renderProductBase } from "@/lib/render";

export const metadata: Metadata = { title: "Materialen", description: "Hout, bamboe, leisteen, kurk, leer, acryl en aluminium. Lees wat elk materiaal bijzonder maakt en hoe je het onderhoudt.", alternates: { canonical: "/materialen" } };

export default function Materialen() {
  const materials = getMaterials();
  const products = getProducts();
  return (
    <div className="container">
      <div className="page-head"><span className="eyebrow">Materialen</span><h1>Echt materiaal, met zorg gekozen</h1><p className="lead">We werken alleen met materialen die we zelf hebben getest. Natuurlijke materialen verschillen altijd een beetje in kleur en tekening; dat maakt elk stuk uniek.</p></div>
      <div className="grid grid-3">
        {materials.map((m) => {
          const base = renderProductBase({ shape: "rect" }, { widthMm: 160, heightMm: 100 }, m, `mat-${m.slug}`);
          const count = products.filter((p) => p.materials.some((x) => x.materialSlug === m.slug)).length;
          return (
            <article key={m.slug} className="card" style={{ padding: "var(--s4)" }}>
              <div className="material-swatch" dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${base.defs}</defs>${base.body}<text x="80" y="56" text-anchor="middle" font-family="var(--font-cormorant), serif" font-size="18" font-weight="600" fill="${m.engraveHex}" opacity="0.9">Zo ziet het eruit</text></svg>` }} />
              <h2 style={{ fontSize: "var(--fs-lg)", marginBottom: "var(--s2)" }}>{m.name}</h2>
              <p style={{ fontSize: "var(--fs-sm)" }}>{m.description}</p>
              <p className="muted" style={{ fontSize: "var(--fs-xs)" }}><strong>Onderhoud:</strong> {m.care}</p>
              <Link href={`/shop?materiaal=${m.slug}`} className="link-arrow">{count} {count === 1 ? "product" : "producten"}</Link>
            </article>
          );
        })}
      </div>
      <section className="section prose">
        <h2>Wat we bewust niet doen</h2>
        <p>We bewerken geen transparant acryl, onbehandeld glas, sterk spiegelende metalen, pvc, vinyl of onbekende kunststoffen. Die geven geen mooi of veilig resultaat. Producten voor contact met voedsel of voor kinderen bieden we pas aan als de veiligheid daarvan is vastgesteld.</p>
      </section>
    </div>
  );
}
