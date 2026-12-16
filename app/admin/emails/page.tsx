import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "E-mails" };

export default async function Emails() {
  await requireAdmin();
  const rows = db().prepare("SELECT * FROM email_outbox ORDER BY id DESC LIMIT 100").all() as { id: number; to_addr: string; subject: string; body: string; created_at: string }[];
  return (
    <>
      <h1>E-mail outbox</h1>
      <p className="muted" style={{ fontSize: "var(--fs-sm)" }}>In fase 1 worden transactionele e-mails hier vastgelegd. Koppel vóór livegang een e-maildienst (zie docs/implementatieplan.md).</p>
      <div className="stack">{rows.map((r) => (
        <details key={r.id} className="card"><summary style={{ cursor: "pointer" }}><strong>{r.subject}</strong> → {r.to_addr} <small className="muted">· {new Date(r.created_at).toLocaleString("nl-NL")}</small></summary><pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: "var(--fs-sm)" }}>{r.body}</pre></details>
      ))}{rows.length === 0 && <p className="muted">Nog geen e-mails.</p>}</div>
    </>
  );
}
