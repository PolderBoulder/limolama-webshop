import Link from "next/link";
import { getMaterials, getProducts, getProduct } from "@/lib/catalog";
import { COLLECTIONS, OCCASIONS } from "@/lib/catalog-data";
import ProductCard from "@/components/ProductCard";
import ProductVisual from "@/components/ProductVisual";
import MiniStudio from "@/components/MiniStudio";
import type { Product } from "@/lib/types";

export default function Home() {
  const products = getProducts();
  const materials = getMaterials();
  const by = (slug: string) => products.find((p) => p.slug === slug);
  const featured = products.filter((p) => p.featured).slice(0, 8);
  const mini = getProduct("gegraveerde-borrelplank") ?? products[0];
  const heroItems: { p?: Product; mat: string; style: React.CSSProperties; r: string }[] = [
    { p: by("gegraveerde-borrelplank"), mat: "walnoot", style: { left: "4%", top: "18%", width: "70%" }, r: "-4deg" },
    { p: by("geboortebord"), mat: "berken-multiplex", style: { right: "2%", top: "4%", width: "44%" }, r: "5deg" },
    { p: by("sleutelhanger-met-naam"), mat: "leer-cognac", style: { left: "14%", bottom: "6%", width: "15%" }, r: "-10deg" },
    { p: by("leisteen-onderzetters"), mat: "leisteen", style: { right: "10%", bottom: "8%", width: "30%" }, r: "0deg" },
    { p: by("kersthanger-met-naam"), mat: "eiken", style: { left: "40%", bottom: "2%", width: "18%" }, r: "8deg" },
  ];
  const collectionVisual: Record<string, string> = {
    wonen: "houten-naambord-voordeur", "keuken-tafelen": "gegraveerde-borrelplank", "bruiloft-events": "welkomstbord-bruiloft",
    "persoonlijke-cadeaus": "sleutelhanger-met-naam", "baby-gezin": "geboortebord", huisdieren: "huisdierpenning", seizoenen: "kersthanger-met-naam", zakelijk: "naamplaatje-bureau",
  };
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Persoonlijk gemaakt. Uniek voor jou.</span>
            <h1>Maak het <em>persoonlijk</em>.</h1>
            <p className="lead">Unieke cadeaus, speciaal ontworpen voor jou en de mensen die je lief zijn.</p>
            <div className="row">
              <Link href="/shop" className="btn">Ontdek de collectie</Link>
              <Link href="/ontwerp" className="btn btn-ghost">Ontwerp jouw product</Link>
            </div>
            <div className="usp" aria-label="Zo werkt het">
              <span>Direct een live preview</span><span>Prijs en levertijd vooraf duidelijk</span><span>Bestellen zonder account</span>
            </div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="blob" />
            {heroItems.filter((h) => h.p).map((h, i) => (
              <div key={i} className="item" style={{ ...h.style, transform: `rotate(${h.r})`, ["--r" as string]: h.r, animationDelay: `${i * -1.7}s` }}>
                <ProductVisual product={h.p!} materials={materials} materialSlug={h.mat} uid={`hero${i}`} pad={0} />
              </div>
            ))}
            <span className="hero-note">Illustratieve weergave</span>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div className="section-head"><h2>Shop op categorie</h2><Link href="/shop" className="link-arrow">Alles bekijken</Link></div>
          <div className="grid grid-4">
            {COLLECTIONS.map((c, i) => {
              const p = by(collectionVisual[c.slug]);
              return (
                <Link key={c.slug} href={`/shop?collectie=${c.slug}`} className="tile" style={{ background: i % 3 === 1 ? "var(--linen-2)" : i % 3 === 2 ? "#dfe3d8" : "var(--sand)" }}>
                  <div className="tile-visual">{p && <ProductVisual product={p} materials={materials} uid={`t-${c.slug}`} pad={0} />}</div>
                  <h3>{c.name}</h3>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head"><h2>Waar is het voor?</h2></div>
          <div className="chips">
            {OCCASIONS.map((o) => <Link key={o.slug} href={`/gelegenheden/${o.slug}`} className="chip">{o.name}</Link>)}
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div className="section-head"><h2>Favorieten om mee te beginnen</h2><Link href="/shop" className="link-arrow">Naar de shop</Link></div>
          <div className="grid grid-4">{featured.map((p) => <ProductCard key={p.slug} product={p} materials={materials} />)}</div>
        </div>
      </section>

      <section className="section bg-white" style={{ marginTop: "var(--s8)" }}>
        <div className="container">{mini && <MiniStudio product={mini} materials={materials} />}</div>
      </section>

      <section className="section">
        <div className="container">
          <span className="eyebrow">Zo bestel je</span>
          <h2 style={{ maxWidth: "18ch" }}>Van idee naar cadeau in vier stappen</h2>
          <ol className="steps" style={{ marginTop: "var(--s6)" }}>
            <li><h3>Kies je product</h3><p>Zoek op gelegenheid, ontvanger of materiaal. Of laat de cadeau-hulp kiezen.</p></li>
            <li><h3>Maak het van jou</h3><p>Tekst, lettertype, icoon of eigen foto. Je ziet direct hoe het wordt.</p></li>
            <li><h3>Controleer en bestel</h3><p>We checken automatisch of alles goed past. Daarna betaal je veilig, zonder account.</p></li>
            <li><h3>Wij maken het</h3><p>We controleren je ontwerp nog een keer met de hand en maken het met zorg.</p></li>
          </ol>
        </div>
      </section>

      <section className="section bg-sand">
        <div className="container grid grid-2" style={{ alignItems: "center" }}>
          <div>
            <span className="eyebrow">Materialen</span>
            <h2>Echt materiaal. Elk stuk een beetje anders.</h2>
            <p className="lead">Hout met nerf, leisteen met karakter, leer dat mooier wordt met de tijd. We werken alleen met materialen die we zelf hebben getest.</p>
            <Link href="/materialen" className="link-arrow">Bekijk alle materialen</Link>
          </div>
          <div className="grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", gap: "var(--s3)" }}>
            {materials.slice(0, 6).map((m) => {
              const p = by("houten-ansichtkaart");
              return p ? (
                <div key={m.slug} className="material-swatch" style={{ aspectRatio: "1", marginBottom: 0 }} title={m.name}>
                  <ProductVisual product={{ ...p, shape: "rect", materials: [{ materialSlug: m.slug, priceDeltaCents: 0 }] }} materials={materials} materialSlug={m.slug} elements={[]} uid={`ms-${m.slug}`} pad={0} />
                </div>
              ) : null;
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid grid-2" style={{ alignItems: "center" }}>
          <div className="card" style={{ padding: "var(--s6)", background: "var(--charcoal)", color: "var(--linen)", border: 0 }}>
            <span className="eyebrow" style={{ color: "var(--sand)" }}>Zakelijk</span>
            <h2 style={{ color: "var(--linen)" }}>Relatiegeschenken die blijven staan</h2>
            <p>Met jullie logo, ook in kleine series. Per ontvanger een andere naam? Upload een lijst en wij regelen de rest.</p>
            <div className="row"><Link href="/zakelijk" className="btn btn-light">Zakelijke mogelijkheden</Link><Link href="/zakelijk#offerte" className="link-arrow" style={{ color: "var(--linen)" }}>Offerte aanvragen</Link></div>
          </div>
          <div>
            <span className="eyebrow">Hulp nodig bij kiezen?</span>
            <h2>Vier vragen, een paar goede ideeën.</h2>
            <p className="lead">Voor wie, welke gelegenheid, welk budget en welke stijl. Meer hoeven we niet te weten.</p>
            <Link href="/cadeaus#cadeauhulp" className="btn btn-sage">Start de cadeau-hulp</Link>
          </div>
        </div>
      </section>
    </>
  );
}
