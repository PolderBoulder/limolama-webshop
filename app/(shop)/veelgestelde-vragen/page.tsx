import type { Metadata } from "next";
import Link from "next/link";
import { FAQ } from "@/lib/faq";

export const metadata: Metadata = { title: "Veelgestelde vragen", description: "Antwoorden over bestellen, levertijden, personaliseren, uploads, betalen en retourneren.", alternates: { canonical: "/veelgestelde-vragen" } };

export default function Faq() {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  return (
    <div className="container section" style={{ maxWidth: 820 }}>
      <h1 style={{ fontSize: "var(--fs-2xl)" }}>Veelgestelde vragen</h1>
      {FAQ.map((f) => <details key={f.q} className="acc"><summary>{f.q}</summary><div><p>{f.a}</p></div></details>)}
      <p style={{ marginTop: "var(--s6)" }}>Staat je vraag er niet bij? <Link href="/contact">Neem contact op</Link>.</p>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    </div>
  );
}
