import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container section empty" style={{ marginBlock: "var(--s7)" }}>
      <h1 style={{ fontSize: "var(--fs-2xl)" }}>Deze pagina bestaat niet (meer)</h1>
      <p className="muted">Misschien vind je het via de shop of de zoekbalk.</p>
      <div className="row" style={{ justifyContent: "center" }}><Link href="/shop" className="btn">Naar de shop</Link><Link href="/" className="btn btn-ghost">Home</Link></div>
    </div>
  );
}
