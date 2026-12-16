"use client";
import { useState } from "react";

export default function DemoPay({ nr, t, amount }: { nr: string; t: string; amount: string }) {
  const [method, setMethod] = useState("iDEAL | Wero");
  const [busy, setBusy] = useState(false);
  const go = async (result: "paid" | "failed" | "canceled") => {
    setBusy(true);
    const r = await fetch("/api/payments/demo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nr, t, result }) });
    const j = await r.json();
    window.location.href = j.redirect ?? "/";
  };
  return (
    <div className="card" style={{ maxWidth: 480, margin: "0 auto" }}>
      <p className="concept-note">Testbetaalpagina. In productie kom je hier bij de betaalprovider terecht.</p>
      <h1 style={{ fontSize: "var(--fs-xl)" }}>Betaal {amount}</h1>
      <p className="muted">Bestelling {nr}</p>
      <fieldset className="option-group"><legend>Betaalmethode</legend>
        {["iDEAL | Wero", "Bancontact", "Creditcard", "Apple Pay", "Google Pay", "PayPal"].map((m) => (
          <label key={m} className="option-card"><input type="radio" name="m" checked={method === m} onChange={() => setMethod(m)} />{m}</label>
        ))}
      </fieldset>
      <div className="stack">
        <button className="btn btn-accent btn-block" disabled={busy} onClick={() => go("paid")}>Simuleer: betaling geslaagd</button>
        <button className="btn btn-ghost btn-block" disabled={busy} onClick={() => go("failed")}>Simuleer: betaling mislukt</button>
        <button className="btn btn-ghost btn-block" disabled={busy} onClick={() => go("canceled")} style={{ borderColor: "transparent" }}>Annuleren</button>
      </div>
    </div>
  );
}
