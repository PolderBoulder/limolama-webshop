"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { OCCASIONS, RECIPIENTS, STYLES } from "@/lib/catalog-data";

const QUESTIONS = [
  { key: "ontvanger", q: "Voor wie zoek je een cadeau?", options: RECIPIENTS.map((r) => ({ v: r.slug, l: r.name })) },
  { key: "gelegenheid", q: "Wat is de gelegenheid?", options: [...OCCASIONS.map((o) => ({ v: o.slug, l: o.name })), { v: "", l: "Zomaar" }] },
  { key: "max", q: "Wat is je budget?", options: [{ v: "15", l: "Tot € 15" }, { v: "30", l: "Tot € 30" }, { v: "50", l: "Tot € 50" }, { v: "", l: "Maakt niet uit" }] },
  { key: "stijl", q: "Welke stijl spreekt je aan?", options: [...STYLES.map((s) => ({ v: s.slug, l: s.name })), { v: "", l: "Verras me" }] },
] as const;

export default function GiftFinder() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const router = useRouter();
  const q = QUESTIONS[step];
  const pick = (v: string) => {
    const next = { ...answers, [q.key]: v };
    setAnswers(next);
    if (step < QUESTIONS.length - 1) setStep(step + 1);
    else {
      const qs = new URLSearchParams(Object.entries(next).filter(([, x]) => x)).toString();
      router.push(`/cadeaus/resultaat?${qs}`);
    }
  };
  return (
    <div className="finder" id="cadeauhulp">
      <div className="finder-progress" aria-hidden="true">{QUESTIONS.map((_, i) => <span key={i} className={i <= step ? "on" : ""} />)}</div>
      <p className="eyebrow" style={{ color: "var(--sand)" }}>Cadeau-hulp · vraag {step + 1} van {QUESTIONS.length}</p>
      <h2 aria-live="polite">{q.q}</h2>
      <div className="chips" role="group" aria-label={q.q}>
        {q.options.map((o) => <button key={o.l} className="chip" aria-pressed={answers[q.key] === o.v && o.v !== ""} onClick={() => pick(o.v)}>{o.l}</button>)}
      </div>
      {step > 0 && <button className="btn btn-sm btn-light" style={{ marginTop: "var(--s5)" }} onClick={() => setStep(step - 1)}>← Vorige vraag</button>}
    </div>
  );
}
