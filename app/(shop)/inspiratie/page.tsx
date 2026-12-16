import type { Metadata } from "next";
import Link from "next/link";
import { getMaterials, getProduct } from "@/lib/catalog";
import { productSvg } from "@/components/ProductVisual";
import { engraveArea } from "@/lib/shapes";
import { TEMPLATES } from "@/lib/design-assets";
import type { DesignElement } from "@/lib/types";

export const metadata: Metadata = { title: "Inspiratie", description: "Ideeën en voorbeeldontwerpen om je eigen persoonlijke product mee te beginnen.", alternates: { canonical: "/inspiratie" } };

const IDEAS = [
  { slug: "wanddecoratie-quote", mat: "berken-multiplex", tpl: "quote", title: "Een zin die alleen jullie begrijpen", text: "Een songregel, een uitspraak van oma of jullie eigen huisregel. Groot aan de muur wordt het iets om elke dag even naar te kijken." },
  { slug: "gegraveerde-borrelplank", mat: "walnoot", tpl: "naam-datum", title: "Het cadeau voor elk stel", text: "Namen en trouwdatum op een borrelplank: een cadeau dat bij elke borrel terugkomt." },
  { slug: "geboortebord", mat: "berken-multiplex", tpl: "familie", title: "Een nieuwe naam in huis", text: "Eerst aan de deur, daarna in de kinderkamer. Voeg geboortedatum en gewicht toe." },
  { slug: "naambord-huisdier", mat: "leisteen", tpl: "huisdier", title: "Een plekje voor de hond", text: "Boven de mand of bij het voerplekje. Met pootje of hartje." },
  { slug: "ringdoosje", mat: "walnoot", tpl: "monogram", title: "Monogram, tijdloos", text: "Eén letter zegt soms meer dan een hele zin." },
];

export default function Inspiratie() {
  const materials = getMaterials();
  return (
    <div className="container">
      <div className="page-head"><span className="eyebrow">Inspiratie</span><h1>Ideeën om mee te beginnen</h1><p className="lead">Voorbeeldontwerpen die je met één klik aanpast. Klantfoto&apos;s van echte bestellingen volgen hier zodra ze er zijn.</p></div>
      <div className="stack" style={{ display: "grid", gap: "var(--s7)" }}>
        {IDEAS.map((idea, i) => {
          const p = getProduct(idea.slug);
          if (!p) return null;
          const size = p.sizes[0];
          const els = TEMPLATES.find((t) => t.id === idea.tpl)!.build(engraveArea(p.shape, size)).map((e, n) => ({ ...e, id: `i${n}` }) as DesignElement);
          return (
            <article key={idea.slug} className="grid grid-2" style={{ alignItems: "center", direction: i % 2 ? "rtl" : "ltr" }}>
              <div style={{ direction: "ltr", background: i % 2 ? "var(--sand)" : "var(--linen-2)", borderRadius: "var(--radius-lg)", padding: "10%", aspectRatio: "4/3", display: "grid", placeItems: "center" }} dangerouslySetInnerHTML={{ __html: productSvg(p, materials, { materialSlug: idea.mat, elements: els, uid: `insp${i}` }) }} />
              <div style={{ direction: "ltr" }}>
                <span className="eyebrow">{p.name}</span>
                <h2 style={{ fontSize: "var(--fs-xl)" }}>{idea.title}</h2>
                <p>{idea.text}</p>
                <Link href={`/ontwerp/${p.slug}?materiaal=${idea.mat}`} className="btn btn-ghost">Maak je eigen versie</Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
