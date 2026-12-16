"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function SearchBox({ className = "search" }: { className?: string }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<{ slug: string; name: string; price: string }[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const router = useRouter();
  const listId = useId();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    clearTimeout(timer.current);
    if (q.trim().length < 2) { setResults([]); return; }
    timer.current = setTimeout(async () => {
      const r = await fetch(`/api/search?q=${encodeURIComponent(q)}`).then((r) => r.json()).catch(() => ({ results: [] }));
      setResults(r.results); setActive(-1); setOpen(true);
    }, 160);
  }, [q]);

  return (
    <form role="search" className={className} action="/shop" onSubmit={(e) => {
      if (active >= 0 && results[active]) { e.preventDefault(); router.push(`/shop/${results[active].slug}`); setOpen(false); }
    }}>
      <label htmlFor={`${listId}-q`} className="sr-only">Zoeken</label>
      <input id={`${listId}-q`} type="search" name="q" placeholder="Zoek een cadeau…" autoComplete="off" value={q}
        role="combobox" aria-expanded={open && results.length > 0} aria-controls={listId} aria-autocomplete="list"
        onChange={(e) => setQ(e.target.value)} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
          if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, -1)); }
          if (e.key === "Escape") setOpen(false);
        }} style={{ minHeight: 40, borderRadius: 999, paddingInline: 16 }} />
      {open && q.trim().length >= 2 && (
        <ul id={listId} className="search-results" role="listbox">
          {results.length === 0 ? (
            <li><span className="muted">Niets gevonden. Probeer &lsquo;naam&rsquo;, &lsquo;plank&rsquo; of &lsquo;baby&rsquo;.</span></li>
          ) : results.map((r, i) => (
            <li key={r.slug} role="option" aria-selected={i === active}>
              <a href={`/shop/${r.slug}`} aria-selected={i === active}><span>{r.name}</span><span className="muted">vanaf {r.price}</span></a>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
