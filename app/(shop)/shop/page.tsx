import type { Metadata } from "next";
import Link from "next/link";
import { filterProducts, getMaterials, type ShopFilter } from "@/lib/catalog";
import { COLLECTIONS, OCCASIONS, RECIPIENTS, STYLES } from "@/lib/catalog-data";
import ProductCard from "@/components/ProductCard";

export const metadata: Metadata = { title: "Shop gepersonaliseerde producten", description: "Alle persoonlijke producten op een rij. Filter op ontvanger, gelegenheid, prijs, materiaal, stijl en levertijd.", alternates: { canonical: "/shop" } };

const KEYS = ["q", "collectie", "gelegenheid", "ontvanger", "materiaal", "stijl", "type", "max", "levertijd", "sort"] as const;

export default async function Shop({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const f: ShopFilter = Object.fromEntries(KEYS.map((k) => [k, typeof sp[k] === "string" ? sp[k]!.slice(0, 60) : undefined]));
  const products = filterProducts(f);
  const materials = getMaterials();
  const href = (patch: Partial<ShopFilter>) => {
    const next = { ...f, ...patch };
    const qs = new URLSearchParams(Object.entries(next).filter(([, v]) => v) as [string, string][]).toString();
    return `/shop${qs ? `?${qs}` : ""}`;
  };
  const groups: { key: keyof ShopFilter; label: string; items: readonly { slug: string; name: string }[] }[] = [
    { key: "collectie", label: "Categorie", items: COLLECTIONS },
    { key: "ontvanger", label: "Voor wie", items: RECIPIENTS },
    { key: "gelegenheid", label: "Gelegenheid", items: OCCASIONS },
    { key: "max", label: "Prijs", items: [{ slug: "15", name: "Tot € 15" }, { slug: "30", name: "Tot € 30" }, { slug: "50", name: "Tot € 50" }, { slug: "100", name: "Tot € 100" }] },
    { key: "materiaal", label: "Materiaal", items: materials.map((m) => ({ slug: m.slug, name: m.name })) },
    { key: "stijl", label: "Stijl", items: STYLES },
    { key: "levertijd", label: "Klaar binnen", items: [{ slug: "3", name: "3 werkdagen" }, { slug: "5", name: "5 werkdagen" }] },
  ];
  const active = groups.flatMap((g) => (f[g.key] ? [{ key: g.key, label: g.items.find((i) => i.slug === f[g.key])?.name ?? f[g.key]! }] : []));
  const collection = COLLECTIONS.find((c) => c.slug === f.collectie);
  return (
    <div className="container">
      <div className="page-head" style={{ paddingBottom: "var(--s4)" }}>
        <h1>{f.q ? `Zoekresultaten voor “${f.q}”` : collection?.name ?? "Alle producten"}</h1>
        <p className="lead">{collection?.intro ?? "Kies een product en maak het in een paar minuten helemaal van jou."}</p>
      </div>
      <div className="shop-layout">
        <aside className="filters" aria-label="Filters">
          <details className="filters-panel" open>
            <summary className="btn btn-ghost btn-sm" style={{ marginBottom: "var(--s4)" }}>Filters</summary>
            {groups.map((g) => (
              <fieldset key={g.key}>
                <legend>{g.label}</legend>
                {g.items.map((i) => {
                  const on = f[g.key] === i.slug;
                  return <Link key={i.slug} href={href({ [g.key]: on ? undefined : i.slug })} className={on ? "active" : undefined} aria-current={on ? "true" : undefined} scroll={false}>{i.name}</Link>;
                })}
              </fieldset>
            ))}
          </details>
        </aside>
        <section aria-label="Producten">
          <div className="row" style={{ justifyContent: "space-between", marginBottom: "var(--s4)" }}>
            <div className="active-filters">
              {active.map((a) => <Link key={a.key} href={href({ [a.key]: undefined })} className="chip active" scroll={false} aria-label={`Filter ${a.label} verwijderen`}>{a.label} ✕</Link>)}
              {f.q && <Link href={href({ q: undefined })} className="chip active">“{f.q}” ✕</Link>}
              {(active.length > 0 || f.q) && <Link href="/shop" className="chip">Wis alles</Link>}
            </div>
            <form className="row" action="/shop">
              {KEYS.filter((k) => k !== "sort" && f[k]).map((k) => <input key={k} type="hidden" name={k} value={f[k]} />)}
              <label htmlFor="sort" className="sr-only">Sorteren</label>
              <select id="sort" name="sort" defaultValue={f.sort ?? ""} style={{ width: "auto", minHeight: 40 }}>
                <option value="">Aanbevolen</option><option value="prijs-op">Prijs laag-hoog</option><option value="prijs-af">Prijs hoog-laag</option><option value="snel">Snelst klaar</option>
              </select>
              <button className="btn btn-sm btn-ghost" type="submit">Sorteer</button>
            </form>
          </div>
          <p className="muted" aria-live="polite" style={{ fontSize: "var(--fs-sm)" }}>{products.length} {products.length === 1 ? "product" : "producten"}</p>
          {products.length ? (
            <div className="grid grid-3">{products.map((p) => <ProductCard key={p.slug} product={p} materials={materials} />)}</div>
          ) : (
            <div className="empty">
              <h2 style={{ fontSize: "var(--fs-xl)" }}>Hier vonden we niets</h2>
              <p className="muted">Probeer een ander filter of een van deze populaire zoekopdrachten:</p>
              <div className="chips" style={{ justifyContent: "center" }}>
                {["naambord", "borrelplank", "baby", "huisdier", "kerst", "logo"].map((s) => <Link key={s} href={`/shop?q=${s}`} className="chip">{s}</Link>)}
              </div>
              <p style={{ marginTop: "var(--s5)" }}><Link href="/cadeaus#cadeauhulp" className="link-arrow">Of laat de cadeau-hulp meedenken</Link></p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
