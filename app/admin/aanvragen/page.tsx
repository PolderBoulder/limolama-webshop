import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { updateQuoteStatus } from "@/lib/admin-actions";

export const metadata = { title: "Offertes & contact" };

export default async function Requests() {
  await requireAdmin();
  const quotes = db().prepare("SELECT * FROM quote_requests ORDER BY id DESC LIMIT 200").all() as Record<string, string | number | null>[];
  const msgs = db().prepare("SELECT * FROM contact_messages ORDER BY id DESC LIMIT 200").all() as Record<string, string | null>[];
  return (
    <>
      <h1>Offerteaanvragen</h1>
      <div className="stack" style={{ marginBottom: "var(--s6)" }}>
        {quotes.length === 0 && <p className="muted">Nog geen aanvragen.</p>}
        {quotes.map((q) => {
          const names = String(q.names_csv ?? "").split(/\r?\n/).filter((l) => l.trim());
          return (
            <article key={q.id} className="card" style={{ fontSize: "var(--fs-sm)" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <strong>{q.company} · {q.name}</strong>
                <form action={updateQuoteStatus} className="row"><input type="hidden" name="id" value={Number(q.id)} />
                  <select name="status" defaultValue={String(q.status)} style={{ width: "auto", minHeight: 36 }}>{["nieuw", "in behandeling", "offerte verstuurd", "akkoord", "afgewezen"].map((s) => <option key={s}>{s}</option>)}</select>
                  <button className="btn btn-sm btn-ghost">Bijwerken</button></form>
              </div>
              <p><a href={`mailto:${q.email}`}>{q.email}</a> {q.phone && `· ${q.phone}`} · {new Date(String(q.created_at)).toLocaleString("nl-NL")}</p>
              <p><strong>Product:</strong> {q.product ?? "—"} · <strong>Aantal:</strong> {q.quantity ?? "—"} · <strong>Deadline:</strong> {q.deadline ?? "—"}</p>
              {q.message && <p>{q.message}</p>}
              {names.length > 0 && <details><summary>{names.length} namen in lijst</summary><pre style={{ whiteSpace: "pre-wrap" }}>{names.slice(0, 500).join("\n")}</pre></details>}
            </article>
          );
        })}
      </div>
      <h2 style={{ fontSize: "var(--fs-xl)" }}>Contactberichten</h2>
      <div className="stack">
        {msgs.length === 0 && <p className="muted">Nog geen berichten.</p>}
        {msgs.map((m) => <article key={m.id} className="card" style={{ fontSize: "var(--fs-sm)" }}><strong>{m.name}</strong> · <a href={`mailto:${m.email}`}>{m.email}</a>{m.order_number && ` · order ${m.order_number}`} · <small>{new Date(String(m.created_at)).toLocaleString("nl-NL")}</small><p style={{ marginTop: 6, whiteSpace: "pre-wrap" }}>{m.message}</p></article>)}
      </div>
    </>
  );
}
