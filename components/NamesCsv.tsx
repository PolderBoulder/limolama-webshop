"use client";
import { useState } from "react";

/** Namenlijst inlezen (CSV of tekst). Wordt als tekst meegestuurd met de offerteaanvraag. */
export default function NamesCsv() {
  const [text, setText] = useState("");
  const names = text.split(/\r?\n/).map((l) => l.split(/[;,\t]/)[0].trim()).filter(Boolean);
  return (
    <div className="field">
      <label htmlFor="q-names">Namenlijst <span className="muted" style={{ fontWeight: 400 }}>(optioneel)</span></label>
      <textarea id="q-names" name="names_csv" value={text} onChange={(e) => setText(e.target.value)} placeholder={"Eén naam per regel, of plak je CSV\nAnna de Vries\nBram Jansen"} />
      <div className="row" style={{ justifyContent: "space-between" }}>
        <label className="btn btn-sm btn-ghost" style={{ margin: 0, fontWeight: 600 }}>CSV kiezen
          <input type="file" accept=".csv,.txt,text/csv,text/plain" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f && f.size < 200_000) setText(await f.text()); }} />
        </label>
        <span className="hint" aria-live="polite">{names.length ? `${names.length} namen herkend` : ""}</span>
      </div>
    </div>
  );
}
