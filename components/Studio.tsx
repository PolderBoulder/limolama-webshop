"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { Design, DesignElement, ImageElement, Material, PricingSettings, Product } from "@/lib/types";
import { FONTS, ICONS, TEMPLATES, fontById } from "@/lib/design-assets";
import { engraveArea } from "@/lib/shapes";
import { renderProductBase, sampleElements } from "@/lib/render";
import { validateDesign, hasErrors, elementBox } from "@/lib/validation";
import { unitPrice, formatEuro } from "@/lib/pricing";
import { useCart, uid, saveDesign, loadDesigns } from "./CartProvider";
import * as I from "./Icons";

type Els = DesignElement[];
const SNAP_MM = 1.5;

export default function Studio({ product, materials, settings }: { product: Product; materials: Material[]; settings: PricingSettings }) {
  const sp = useSearchParams();
  const router = useRouter();
  const cart = useCart();

  const initialMat = product.materials.some((m) => m.materialSlug === sp.get("materiaal")) ? sp.get("materiaal")! : product.materials[0].materialSlug;
  const initialSize = product.sizes.find((s) => s.id === Number(sp.get("maat")))?.id ?? product.sizes[0].id;

  const [matSlug, setMatSlug] = useState(initialMat);
  const [sizeId, setSizeId] = useState(initialSize);
  const size = product.sizes.find((s) => s.id === sizeId)!;
  const material = materials.find((m) => m.slug === matSlug)!;
  const area = engraveArea(product.shape, size);

  const initialEls = useMemo<Els>(() => {
    const els = sampleElements(product, size).map((e) => ({ ...e, id: uid() }));
    const t = sp.get("tekst");
    if (t && els[0]?.type === "text") (els[0] as Extract<DesignElement, { type: "text" }>).text = t.slice(0, 40);
    return els;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [els, setEls] = useState<Els>(initialEls);
  const [past, setPast] = useState<Els[]>([]);
  const [future, setFuture] = useState<Els[]>([]);
  const [selected, setSelected] = useState<string | null>(initialEls[0]?.id ?? null);
  const [zoom, setZoom] = useState(1);
  const [guides, setGuides] = useState(true);
  const [preview, setPreview] = useState(false);
  const [snapLines, setSnapLines] = useState<{ v?: number; h?: number }>({});
  const [rights, setRights] = useState(false);
  const [qty, setQty] = useState(1);
  const [savedId, setSavedId] = useState<string>(() => uid());
  const [designName, setDesignName] = useState(product.name);
  const [toast, setToast] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [tab, setTab] = useState<"maak" | "pas" | "check">("maak");
  const [editingCartId, setEditingCartId] = useState<string | null>(null);
  const [measured, setMeasured] = useState<Record<string, { w: number; h: number }>>({});
  const svgRef = useRef<SVGSVGElement>(null);
  const textRefs = useRef<Record<string, SVGTextElement | null>>({});
  const drag = useRef<{ id: string; dx: number; dy: number; before: Els; moved: boolean } | null>(null);

  // Ontwerp laden vanuit "Mijn ontwerpen" of de winkelwagen
  useEffect(() => {
    const load = (d: Design, rightsOk?: boolean) => {
      if (product.materials.some((m) => m.materialSlug === d.materialSlug)) setMatSlug(d.materialSlug);
      if (product.sizes.some((s) => s.id === d.sizeId)) setSizeId(d.sizeId);
      setEls(d.elements); setSelected(d.elements[0]?.id ?? null); setRights(!!rightsOk);
    };
    const savedParam = sp.get("ontwerp");
    if (savedParam) {
      const s = loadDesigns().find((x) => x.id === savedParam);
      if (s && s.productSlug === product.slug) { load(s.design, s.design.rightsConfirmed); setSavedId(s.id); setDesignName(s.name); }
    }
    const itemParam = sp.get("item");
    if (itemParam && cart.ready) {
      const it = cart.items.find((x) => x.id === itemParam);
      if (it?.design && it.productSlug === product.slug) { load(it.design, it.design.rightsConfirmed); setQty(it.qty); setEditingCartId(it.id); }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart.ready]);

  const commit = useCallback((next: Els | ((e: Els) => Els)) => {
    setEls((cur) => {
      const n = typeof next === "function" ? next(cur) : next;
      if (n === cur) return cur;
      setPast((p) => [...p.slice(-60), cur]);
      setFuture([]);
      return n;
    });
  }, []);
  const undo = () => { if (!past.length) return; setFuture((f) => [els, ...f]); setEls(past[past.length - 1]); setPast((p) => p.slice(0, -1)); };
  const redo = () => { if (!future.length) return; setPast((p) => [...p, els]); setEls(future[0]); setFuture((f) => f.slice(1)); };

  const pending = useRef<Els | null>(null);
  const updateEl = (id: string, patch: Partial<DesignElement>, record = true) => {
    const fn = (cur: Els) => cur.map((e) => (e.id === id ? ({ ...e, ...patch } as DesignElement) : e));
    if (record) { flush(); commit(fn); } else { if (!pending.current) pending.current = els; setEls(fn); }
  };
  /** Live wijzigingen (sliders, typen) als één stap in de geschiedenis vastleggen. */
  const flush = () => {
    const snap = pending.current;
    if (!snap) return;
    pending.current = null;
    setPast((p) => [...p.slice(-60), snap]);
    setFuture([]);
  };
  const sel = els.find((e) => e.id === selected) ?? null;

  // Werkelijke tekstmaten meten voor nauwkeurige validatie en selectiekaders
  useLayoutEffect(() => {
    const m: Record<string, { w: number; h: number }> = {};
    let changed = false;
    for (const e of els) {
      if (e.type !== "text") continue;
      const node = textRefs.current[e.id];
      if (!node) continue;
      try {
        const b = node.getBBox();
        m[e.id] = { w: b.width, h: Math.max(b.height * 0.78, e.sizeMm * 0.7) };
        const old = measured[e.id];
        if (!old || Math.abs(old.w - m[e.id].w) > 0.2 || Math.abs(old.h - m[e.id].h) > 0.2) changed = true;
      } catch { /* nog niet gerenderd */ }
    }
    if (changed || Object.keys(measured).length !== Object.keys(m).length) setMeasured(m);
  });
  // Fonts laden later in; daarna opnieuw meten
  useEffect(() => { document.fonts?.ready.then(() => setMeasured({})); }, []);

  const design: Design = { productSlug: product.slug, materialSlug: matSlug, sizeId, elements: els, rightsConfirmed: rights };
  const issues = useMemo(() => validateDesign(design, product, { measured }), [els, matSlug, sizeId, rights, measured]); // eslint-disable-line react-hooks/exhaustive-deps
  const blocking = hasErrors(issues);
  const price = unitPrice(product, matSlug, sizeId, design, settings);
  const errorIds = new Set(issues.filter((i) => i.severity === "error" && i.elementId).map((i) => i.elementId));

  // ---------- Toevoegen ----------
  const addText = () => {
    const id = uid();
    commit((cur) => [...cur, { id, type: "text", text: "Jouw tekst", font: "dmsans", x: area.x + area.w / 2, y: area.y + area.h / 2, sizeMm: Math.max(fontById("dmsans").minMm * 1.6, Math.round(area.h * 0.14)), rotation: 0, align: "middle" }]);
    setSelected(id); setTab("pas");
  };
  const addIcon = (icon: string) => {
    const id = uid();
    commit((cur) => [...cur, { id, type: "icon", icon, x: area.x + area.w / 2, y: area.y + area.h / 2, sizeMm: Math.max(6, Math.round(Math.min(area.w, area.h) * 0.25)), rotation: 0 }]);
    setSelected(id); setTab("pas");
  };
  const applyTemplate = (tid: string) => {
    const t = TEMPLATES.find((x) => x.id === tid)!;
    const next = t.build(area).map((e) => ({ ...e, id: uid() }) as DesignElement);
    commit(next); setSelected(next[0]?.id ?? null);
  };
  const onUpload = async (file: File) => {
    setUploadError(null);
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) { setUploadError("Gebruik een JPG, PNG of WebP. Andere bestandstypen kunnen we niet maken."); return; }
    if (file.size > 10 * 1024 * 1024) { setUploadError("Dit bestand is groter dan 10 MB. Kies een kleinere versie."); return; }
    setUploading(true);
    try {
      const dims = await new Promise<{ w: number; h: number }>((res, rej) => {
        const img = new Image(); const url = URL.createObjectURL(file);
        img.onload = () => { res({ w: img.naturalWidth, h: img.naturalHeight }); URL.revokeObjectURL(url); };
        img.onerror = () => rej(new Error("Deze afbeelding kunnen we niet openen."));
        img.src = url;
      });
      const fd = new FormData(); fd.append("file", file); fd.append("width", String(dims.w)); fd.append("height", String(dims.h));
      const r = await fetch("/api/uploads", { method: "POST", body: fd });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Uploaden mislukt.");
      const ratio = dims.w / dims.h;
      let w = area.w * 0.7, h = w / ratio;
      if (h > area.h * 0.7) { h = area.h * 0.7; w = h * ratio; }
      const id = uid();
      const el: ImageElement = { id, type: "image", src: j.url, uploadId: j.id, x: area.x + area.w / 2, y: area.y + area.h / 2, widthMm: Math.round(w * 10) / 10, heightMm: Math.round(h * 10) / 10, naturalW: dims.w, naturalH: dims.h, rotation: 0, mode: file.type === "image/png" ? "logo" : "photo" };
      commit((cur) => [...cur, el]); setSelected(id); setTab("pas");
    } catch (e) {
      setUploadError((e as Error).message);
    } finally { setUploading(false); }
  };

  const remove = (id: string) => { commit((cur) => cur.filter((e) => e.id !== id)); setSelected(null); };
  const duplicate = (id: string) => {
    const e = els.find((x) => x.id === id); if (!e) return;
    const nid = uid();
    commit((cur) => [...cur, { ...e, id: nid, x: e.x + 4, y: e.y + 4 }]); setSelected(nid);
  };
  const center = (axis: "h" | "v") => sel && updateEl(sel.id, axis === "h" ? { x: area.x + area.w / 2 } : { y: area.y + area.h / 2 });

  // ---------- Slepen ----------
  const toMm = (ev: { clientX: number; clientY: number }) => {
    const svg = svgRef.current!; const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse()); return { x: p.x, y: p.y };
  };
  const onPointerDown = (e: React.PointerEvent, el: DesignElement) => {
    if (preview) return;
    e.stopPropagation(); (e.target as Element).setPointerCapture?.(e.pointerId);
    setSelected(el.id);
    const p = toMm(e);
    drag.current = { id: el.id, dx: p.x - el.x, dy: p.y - el.y, before: els, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return;
    const p = toMm(e);
    let x = p.x - d.dx, y = p.y - d.dy;
    const cx = area.x + area.w / 2, cy = area.y + area.h / 2;
    const lines: { v?: number; h?: number } = {};
    if (Math.abs(x - cx) < SNAP_MM) { x = cx; lines.v = cx; }
    if (Math.abs(y - cy) < SNAP_MM) { y = cy; lines.h = cy; }
    for (const o of els) if (o.id !== d.id) { // uitlijnen op andere elementen
      if (!lines.v && Math.abs(x - o.x) < SNAP_MM) { x = o.x; lines.v = o.x; }
      if (!lines.h && Math.abs(y - o.y) < SNAP_MM) { y = o.y; lines.h = o.y; }
    }
    setSnapLines(lines);
    d.moved = true;
    updateEl(d.id, { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }, false);
  };
  const onPointerUp = () => {
    const d = drag.current; drag.current = null; setSnapLines({});
    if (d?.moved) { setPast((p) => [...p.slice(-60), d.before]); setFuture([]); }
  };

  // ---------- Toetsenbord ----------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !typing) { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y" && !typing) { e.preventDefault(); redo(); return; }
      if (typing || !sel) return;
      const step = e.shiftKey ? 5 : 1;
      const mv: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (mv[e.key]) { e.preventDefault(); updateEl(sel.id, { x: sel.x + mv[e.key][0], y: sel.y + mv[e.key][1] }); }
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); remove(sel.id); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // ---------- Opslaan & bestellen ----------
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(null), 2600); };
  const save = () => { saveDesign({ id: savedId, name: designName || product.name, productSlug: product.slug, productName: product.name, design }); flash("Ontwerp opgeslagen in Mijn ontwerpen"); };
  const saveAsCopy = () => { const id = uid(); saveDesign({ id, name: `${designName || product.name} (kopie)`, productSlug: product.slug, productName: product.name, design }); setSavedId(id); setDesignName(`${designName} (kopie)`); flash("Kopie opgeslagen"); };
  const addToCart = () => {
    if (blocking) { setTab("check"); return; }
    saveDesign({ id: savedId, name: designName || product.name, productSlug: product.slug, productName: product.name, design });
    if (editingCartId) cart.update(editingCartId, { materialSlug: matSlug, sizeId, qty, design, unitCents: price.unitCents });
    else cart.add({ productSlug: product.slug, productName: product.name, materialSlug: matSlug, sizeId, qty, design, unitCents: price.unitCents });
    router.push("/winkelwagen");
  };

  const base = useMemo(() => renderProductBase(product, size, material, "st"), [product, size, material]);
  const pad = Math.max(size.widthMm, size.heightMm) * 0.06;
  const vbW = size.widthMm + pad * 2, vbH = size.heightMm + pad * 2;
  const vb = `${-pad + (vbW - vbW / zoom) / 2} ${-pad + (vbH - vbH / zoom) / 2} ${vbW / zoom} ${vbH / zoom}`;
  const hasImage = els.some((e) => e.type === "image");

  const elementLabel = (e: DesignElement) => (e.type === "text" ? e.text || "(lege tekst)" : e.type === "icon" ? `Icoon: ${ICONS[e.icon]?.label ?? e.icon}` : e.mode === "logo" ? "Logo" : "Foto");

  return (
    <div className="studio">
      <div className="studio-mobile-tabs chips" role="tablist" aria-label="Studio-onderdelen" style={{ background: "var(--white)", padding: "var(--s2) var(--s3)", borderBottom: "1px solid var(--line)" }}>
        {([["maak", "Toevoegen"], ["pas", "Aanpassen"], ["check", blocking ? "Controle ⚠" : "Bestellen"]] as const).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className="chip" aria-pressed={tab === k} onClick={() => setTab(k)} style={{ flex: 1, justifyContent: "center" }}>{l}</button>
        ))}
      </div>

      {/* Links: product & toevoegen */}
      <aside className="studio-panel studio-left" aria-label="Product en elementen" data-hidden={tab !== "maak"}>
        <h2>{product.name}</h2>
        <h3>Materiaal</h3>
        <div className="chips">
          {product.materials.map((m) => {
            const mm = materials.find((x) => x.slug === m.materialSlug)!;
            return <button key={m.materialSlug} className="chip" aria-pressed={matSlug === m.materialSlug} onClick={() => setMatSlug(m.materialSlug)}><span className="swatch" style={{ background: mm.colorHex }} />{mm.name}</button>;
          })}
        </div>
        {product.sizes.length > 1 && (<>
          <h3>Afmeting</h3>
          <div className="chips">{product.sizes.map((s) => <button key={s.id} className="chip" aria-pressed={sizeId === s.id} onClick={() => setSizeId(s.id)}>{s.label}</button>)}</div>
        </>)}
        <h3>Toevoegen</h3>
        <div className="add-grid">
          <button className="add-btn" onClick={addText}><I.IconText />Tekst</button>
          <label className="add-btn" style={{ margin: 0 }}>
            <I.IconImage />{uploading ? "Bezig…" : "Foto / logo"}
            <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={uploading} onChange={(e) => { const f = e.target.files?.[0]; if (f) onUpload(f); e.target.value = ""; }} />
          </label>
          <button className="add-btn" onClick={() => document.getElementById("icon-grid")?.scrollIntoView({ behavior: "smooth", block: "center" })}><I.IconShapes />Icoon</button>
        </div>
        {uploadError && <p className="error-text" role="alert">{uploadError}</p>}
        <p className="hint">Foto&apos;s en logo&apos;s: JPG, PNG of WebP tot 10 MB. Hoe groter de foto, hoe scherper het resultaat.</p>
        <h3>Templates</h3>
        <div className="template-list">{TEMPLATES.map((t) => <button key={t.id} onClick={() => applyTemplate(t.id)}>{t.label}</button>)}</div>
        <h3 id="icons-h">Iconen</h3>
        <div className="icon-grid" id="icon-grid" role="group" aria-labelledby="icons-h">
          {Object.entries(ICONS).map(([k, v]) => (
            <button key={k} onClick={() => addIcon(k)} aria-label={`Icoon ${v.label} toevoegen`} title={v.label}><svg viewBox="0 0 24 24"><path d={v.path} fill="currentColor" fillRule="evenodd" /></svg></button>
          ))}
        </div>
        <h3>Lagen</h3>
        {els.length === 0 ? <p className="muted" style={{ fontSize: "var(--fs-sm)" }}>Nog leeg. Kies een template of voeg tekst toe.</p> : (
          <ul className="layers">{els.map((e) => (
            <li key={e.id}><button aria-pressed={selected === e.id} onClick={() => { setSelected(e.id); setTab("pas"); }}><span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{elementLabel(e)}</span>{errorIds.has(e.id) && <span aria-label="heeft een probleem" style={{ color: "var(--danger)" }}>●</span>}</button></li>
          ))}</ul>
        )}
      </aside>

      {/* Midden: canvas */}
      <section className="studio-center" aria-label="Ontwerp">
        <div className="studio-toolbar" role="toolbar" aria-label="Bewerken">
          <button className="tool" onClick={undo} disabled={!past.length} aria-label="Ongedaan maken" title="Ongedaan maken (Ctrl+Z)"><I.IconUndo /></button>
          <button className="tool" onClick={redo} disabled={!future.length} aria-label="Opnieuw" title="Opnieuw (Ctrl+Y)"><I.IconRedo /></button>
          <span className="sep" />
          <button className="tool" onClick={() => setZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))} disabled={zoom <= 1} aria-label="Uitzoomen"><I.IconZoomOut /></button>
          <span style={{ fontSize: "var(--fs-xs)", minWidth: 40, textAlign: "center" }} aria-live="polite">{Math.round(zoom * 100)}%</span>
          <button className="tool" onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))} disabled={zoom >= 3} aria-label="Inzoomen"><I.IconZoomIn /></button>
          <span className="sep" />
          <button className="tool" aria-pressed={guides} onClick={() => setGuides(!guides)} aria-label="Hulplijnen tonen" title="Hulplijnen"><I.IconGrid /></button>
          <button className="tool" onClick={() => center("h")} disabled={!sel} aria-label="Horizontaal centreren" title="Horizontaal centreren"><I.IconCenterH /></button>
          <button className="tool" onClick={() => center("v")} disabled={!sel} aria-label="Verticaal centreren" title="Verticaal centreren"><I.IconCenterV /></button>
          <button className="tool" onClick={() => sel && duplicate(sel.id)} disabled={!sel} aria-label="Dupliceren" title="Dupliceren"><I.IconCopy /></button>
          <button className="tool" onClick={() => sel && remove(sel.id)} disabled={!sel} aria-label="Verwijderen" title="Verwijderen (Delete)"><I.IconTrash /></button>
          <span className="sep" />
          <button className="tool" aria-pressed={preview} onClick={() => { setPreview(!preview); setSelected(null); }} style={{ paddingInline: 12 }}>{preview ? "Terug naar bewerken" : "Bekijk preview"}</button>
        </div>
        <div className="canvas-wrap" onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onPointerDown={() => setSelected(null)}>
          <svg ref={svgRef} className="canvas" viewBox={vb} role="img" aria-label={`Live preview van ${product.name} in ${material.name}`}>
            <g dangerouslySetInnerHTML={{ __html: `<defs>${base.defs}</defs>${base.body}` }} />
            {guides && !preview && (
              <g pointerEvents="none">
                <rect x={area.x} y={area.y} width={area.w} height={area.h} fill="none" stroke="#C27552" strokeWidth={0.35} strokeDasharray="2 1.5" />
                {snapLines.v !== undefined && <line className="guide-line" x1={snapLines.v} x2={snapLines.v} y1={area.y - 4} y2={area.y + area.h + 4} />}
                {snapLines.h !== undefined && <line className="guide-line" y1={snapLines.h} y2={snapLines.h} x1={area.x - 4} x2={area.x + area.w + 4} />}
              </g>
            )}
            <g filter="url(#e-st)" opacity={0.92}>
              {els.map((e) => {
                const tr = `translate(${e.x} ${e.y}) rotate(${e.rotation || 0})`;
                const common = { onPointerDown: (ev: React.PointerEvent) => onPointerDown(ev, e), className: preview ? undefined : "el-handle", style: { cursor: preview ? "default" : "move" } };
                if (e.type === "text") {
                  const f = fontById(e.font);
                  return <g key={e.id} transform={tr} {...common}><text ref={(n) => { textRefs.current[e.id] = n; }} textAnchor="middle" dy="0.35em" fontFamily={`var(${f.cssVar}), '${f.family}'`} fontWeight={f.weight} fontSize={e.sizeMm} letterSpacing={e.letterSpacing || undefined} fill={material.engraveHex}>{e.text || " "}</text></g>;
                }
                if (e.type === "icon") {
                  const ic = ICONS[e.icon];
                  return <g key={e.id} transform={`${tr} scale(${e.sizeMm / 24}) translate(-12 -12)`} {...common}><rect width={24} height={24} fill="transparent" /><path d={ic?.path} fill={material.engraveHex} fillRule="evenodd" /></g>;
                }
                return <g key={e.id} transform={tr} {...common}><image href={e.src} x={-e.widthMm / 2} y={-e.heightMm / 2} width={e.widthMm} height={e.heightMm} preserveAspectRatio="none" filter={`url(#${e.mode === "logo" ? "k" : "p"}-st)`} /></g>;
              })}
            </g>
            {!preview && els.map((e) => {
              const isSel = e.id === selected, isErr = errorIds.has(e.id);
              if (!isSel && !isErr) return null;
              const b = elementBox(e, measured[e.id]);
              return <rect key={`b-${e.id}`} className={isErr ? "el-error-box" : "el-selected-box"} x={b.x1 - 0.8} y={b.y1 - 0.8} width={b.x2 - b.x1 + 1.6} height={b.y2 - b.y1 + 1.6} rx={0.8} />;
            })}
          </svg>
        </div>
        <p className="canvas-note">{preview ? "Indicatieve preview. Natuurlijke materialen hebben kleine verschillen in kleur en nerf." : "Sleep elementen om ze te verplaatsen. De stippellijn is het gravuregebied. Pijltjestoetsen verschuiven per millimeter."}</p>
      </section>

      {/* Rechts: eigenschappen, controle, bestellen */}
      <aside className="studio-panel studio-right" aria-label="Aanpassen en bestellen" data-hidden={tab === "maak"}>
        <div data-hidden={tab === "check"} className="studio-props">
          <h2>{sel ? "Aanpassen" : "Kies een element"}</h2>
          {!sel && <p className="muted" style={{ fontSize: "var(--fs-sm)" }}>Tik op een tekst, icoon of afbeelding in je ontwerp om het aan te passen.</p>}
          {sel?.type === "text" && (
            <>
              <div className="field"><label htmlFor="p-text">Tekst</label><input id="p-text" type="text" value={sel.text} maxLength={80} onChange={(e) => updateEl(sel.id, { text: e.target.value }, false)} onBlur={() => flush()} /></div>
              <div className="field"><label htmlFor="p-font">Lettertype</label>
                <select id="p-font" value={sel.font} onChange={(e) => { const f = fontById(e.target.value); updateEl(sel.id, { font: f.id, sizeMm: Math.max(sel.sizeMm, f.minMm) }); }}>
                  {FONTS.map((f) => <option key={f.id} value={f.id} style={{ fontFamily: `var(${f.cssVar})` }}>{f.label}</option>)}
                </select>
              </div>
              <RangeField id="p-size" label="Grootte (mm)" min={1} max={Math.round(area.h)} step={0.5} value={sel.sizeMm} onChange={(v) => updateEl(sel.id, { sizeMm: v }, false)} onCommit={() => flush()} />
              <RangeField id="p-ls" label="Letterafstand" min={0} max={Math.max(4, sel.sizeMm * 0.5)} step={0.1} value={sel.letterSpacing ?? 0} onChange={(v) => updateEl(sel.id, { letterSpacing: v }, false)} onCommit={() => flush()} />
            </>
          )}
          {sel?.type === "icon" && <RangeField id="p-isize" label="Grootte (mm)" min={2} max={Math.round(Math.min(area.w, area.h))} step={0.5} value={sel.sizeMm} onChange={(v) => updateEl(sel.id, { sizeMm: v }, false)} onCommit={() => flush()} />}
          {sel?.type === "image" && (
            <>
              <RangeField id="p-iw" label="Breedte (mm)" min={5} max={Math.round(area.w)} step={0.5} value={sel.widthMm} onChange={(v) => updateEl(sel.id, { widthMm: v, heightMm: Math.round((v * sel.naturalH / sel.naturalW) * 10) / 10 }, false)} onCommit={() => flush()} />
              <fieldset className="option-group"><legend>Weergave</legend>
                <div className="chips">
                  <button className="chip" aria-pressed={sel.mode === "photo"} onClick={() => updateEl(sel.id, { mode: "photo" })}>Foto (grijstinten)</button>
                  <button className="chip" aria-pressed={sel.mode === "logo"} onClick={() => updateEl(sel.id, { mode: "logo" })}>Logo (strak)</button>
                </div>
              </fieldset>
            </>
          )}
          {sel && (
            <>
              <RangeField id="p-rot" label="Draaien (°)" min={-180} max={180} step={1} value={sel.rotation} onChange={(v) => updateEl(sel.id, { rotation: Math.abs(v) < 2 ? 0 : v }, false)} onCommit={() => flush()} />
              <div className="row" style={{ marginTop: "var(--s2)" }}>
                <button className="btn btn-sm btn-ghost" onClick={() => center("h")}>Centreer</button>
                <button className="btn btn-sm btn-ghost" onClick={() => duplicate(sel.id)}>Dupliceer</button>
                <button className="btn btn-sm btn-ghost" onClick={() => remove(sel.id)}>Verwijder</button>
              </div>
            </>
          )}
        </div>

        <div data-hidden={tab === "pas"} className="studio-check">
          <h3>Controle</h3>
          {issues.length === 0 ? <p className="ok-box">Alles past en is goed leesbaar.</p> : (
            <ul className="issues" aria-live="polite">
              {issues.map((i, n) => (
                <li key={n} className={`issue ${i.severity}`}>
                  {i.elementId ? <button onClick={() => { setSelected(i.elementId!); setTab("pas"); }} style={{ all: "unset", cursor: "pointer" }}>{i.message}</button> : i.message}
                  {i.fix && <span className="fix">{i.fix}</span>}
                </li>
              ))}
            </ul>
          )}
          {hasImage && (
            <label className="check" style={{ marginTop: "var(--s3)" }}>
              <input type="checkbox" checked={rights} onChange={(e) => setRights(e.target.checked)} />
              <span>Ik heb het recht om deze afbeelding(en) te gebruiken en er staat niets op dat inbreuk maakt op rechten van anderen.</span>
            </label>
          )}

          <h3>Prijs</h3>
          <dl style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 4, fontSize: "var(--fs-sm)", margin: 0 }}>
            <dt>{product.name}</dt><dd style={{ margin: 0 }}>{formatEuro(price.baseCents + price.sizeCents)}</dd>
            {price.materialCents !== 0 && (<><dt>{material.name}</dt><dd style={{ margin: 0 }}>{price.materialCents > 0 ? "+" : "−"}{formatEuro(Math.abs(price.materialCents))}</dd></>)}
            {price.personalizationCents > 0 && (<><dt>Extra personalisatie</dt><dd style={{ margin: 0 }}>+{formatEuro(price.personalizationCents)}</dd></>)}
          </dl>
          <p className="hint">{settings.includedElements} elementen inbegrepen; daarna {formatEuro(settings.extraElementCents)} per element. Eigen afbeelding +{formatEuro(settings.imageUploadCents)}.</p>
          <div className="row" style={{ justifyContent: "space-between", margin: "var(--s3) 0" }}>
            <div className="qty" aria-label="Aantal">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Eén minder">−</button>
              <input type="number" value={qty} min={1} max={500} onChange={(e) => setQty(Math.min(500, Math.max(1, Number(e.target.value) || 1)))} aria-label="Aantal" />
              <button onClick={() => setQty(Math.min(500, qty + 1))} aria-label="Eén meer">+</button>
            </div>
            <strong style={{ fontSize: "var(--fs-lg)" }}>{formatEuro(price.unitCents * qty)}</strong>
          </div>
          {product.isDemoPrice && <p className="hint"><span className="tag tag-demo">Demoprijs</span></p>}
          <button className="btn btn-accent btn-block" onClick={addToCart} aria-disabled={blocking}>{editingCartId ? "Wijziging opslaan" : "In winkelwagen"}</button>
          {blocking && <p className="hint" role="status">Los eerst de rode punten hierboven op.</p>}
          <h3>Bewaren</h3>
          <div className="field"><label htmlFor="d-name" className="sr-only">Naam van je ontwerp</label><input id="d-name" type="text" value={designName} maxLength={60} onChange={(e) => setDesignName(e.target.value)} /></div>
          <div className="row"><button className="btn btn-sm btn-ghost" onClick={save}>Opslaan</button><button className="btn btn-sm btn-ghost" onClick={saveAsCopy}>Opslaan als kopie</button><Link href="/mijn-ontwerpen" className="link-arrow" style={{ fontSize: "var(--fs-xs)" }}>Mijn ontwerpen</Link></div>
          <p className="hint">Ontwerpen worden alleen op dit apparaat bewaard.</p>
        </div>
      </aside>
      {toast && <div role="status" style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", background: "var(--charcoal)", color: "var(--linen)", padding: "10px 18px", borderRadius: 999, zIndex: 60, fontSize: "var(--fs-sm)" }}>{toast}</div>}
      <noscript><p className="container">De ontwerpstudio heeft JavaScript nodig. <Link href={`/shop/${product.slug}`}>Terug naar het product</Link>.</p></noscript>
    </div>
  );
}

function RangeField({ id, label, min, max, step, value, onChange, onCommit }: { id: string; label: string; min: number; max: number; step: number; value: number; onChange: (v: number) => void; onCommit: () => void }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="range-row">
        <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} onPointerUp={onCommit} onKeyUp={onCommit} />
        <input type="number" aria-label={label} min={min} max={max} step={step} value={Math.round(value * 10) / 10} onChange={(e) => onChange(Number(e.target.value))} onBlur={onCommit} />
      </div>
    </div>
  );
}

