"use client";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";

export function ClearCartOnce({ orderNumber }: { orderNumber: string }) {
  const { clear, ready } = useCart();
  useEffect(() => {
    if (!ready) return;
    const k = `ll_cleared_${orderNumber}`;
    if (!sessionStorage.getItem(k)) { clear(); sessionStorage.setItem(k, "1"); }
  }, [ready, clear, orderNumber]);
  return null;
}

export function RetryPayment({ nr, t }: { nr: string; t: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <>
      <button className="btn btn-accent" disabled={busy} onClick={async () => {
        setBusy(true);
        const r = await fetch("/api/payments/retry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nr, t }) });
        const j = await r.json();
        if (r.ok) window.location.href = j.redirect; else { setErr(j.error); setBusy(false); }
      }}>Opnieuw betalen</button>
      {err && <p className="error-text" role="alert">{err}</p>}
    </>
  );
}
