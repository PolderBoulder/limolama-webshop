import { ORDER_STATUSES } from "@/lib/types";

const FLOW = ORDER_STATUSES.filter((s) => s.id !== "cancelled" && s.id !== "awaiting_approval");

export default function OrderTimeline({ status }: { status: string }) {
  if (status === "cancelled") return <p className="alert alert-error">Deze bestelling is geannuleerd.</p>;
  const idx = status === "awaiting_approval" ? FLOW.findIndex((s) => s.id === "design_check") : FLOW.findIndex((s) => s.id === status);
  return (
    <ol className="timeline">
      {FLOW.map((s, i) => (
        <li key={s.id} className={i < idx ? "done" : i === idx ? "current" : ""} aria-current={i === idx ? "step" : undefined}>
          {s.label}{i === idx && status === "awaiting_approval" ? " · we wachten op jouw akkoord op het ontwerp" : ""}
        </li>
      ))}
    </ol>
  );
}
