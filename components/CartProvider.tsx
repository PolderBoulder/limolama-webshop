"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Design } from "@/lib/types";

export interface CartItem {
  id: string;
  productSlug: string;
  productName: string;
  materialSlug: string;
  sizeId: number;
  qty: number;
  design: Design | null;
  /** Indicatie; de server rekent altijd opnieuw */
  unitCents: number;
}

interface CartCtx {
  items: CartItem[];
  ready: boolean;
  count: number;
  add: (item: Omit<CartItem, "id">) => string;
  update: (id: string, patch: Partial<CartItem>) => void;
  remove: (id: string) => void;
  clear: () => void;
}

const Ctx = createContext<CartCtx | null>(null);
const KEY = "ll_cart_v1";

export function uid() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch { /* leeg */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* opslag vol */ }
  }, [items, ready]);
  const add = useCallback((item: Omit<CartItem, "id">) => { const id = uid(); setItems((xs) => [...xs, { ...item, id }]); return id; }, []);
  const update = useCallback((id: string, patch: Partial<CartItem>) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x))), []);
  const remove = useCallback((id: string) => setItems((xs) => xs.filter((x) => x.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);
  const value = useMemo(() => ({ items, ready, count: items.reduce((n, i) => n + i.qty, 0), add, update, remove, clear }), [items, ready, add, update, remove, clear]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart buiten CartProvider");
  return c;
}

// ---------- Mijn ontwerpen (lokaal opgeslagen, geen account nodig) ----------
export interface SavedDesign { id: string; name: string; productSlug: string; productName: string; design: Design; updatedAt: string }
const DKEY = "ll_designs_v1";
export function loadDesigns(): SavedDesign[] {
  try { return JSON.parse(localStorage.getItem(DKEY) || "[]"); } catch { return []; }
}
export function saveDesign(d: Omit<SavedDesign, "updatedAt">) {
  const all = loadDesigns().filter((x) => x.id !== d.id);
  all.unshift({ ...d, updatedAt: new Date().toISOString() });
  localStorage.setItem(DKEY, JSON.stringify(all.slice(0, 50)));
}
export function deleteDesign(id: string) {
  localStorage.setItem(DKEY, JSON.stringify(loadDesigns().filter((x) => x.id !== id)));
}
