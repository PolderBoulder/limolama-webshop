import { redirect } from "next/navigation";
import { login } from "@/lib/admin-actions";
import { currentAdmin, totpRequired, adminPassword } from "@/lib/auth";
import { IS_DEMO } from "@/lib/catalog";

export const metadata = { title: "Inloggen" };

const ERR: Record<string, string> = { "1": "Onjuist wachtwoord.", mfa: "Onjuiste of verlopen code uit je authenticator-app.", geblokkeerd: "Te veel pogingen. Probeer het over 15 minuten opnieuw.", config: "Beheer is niet geconfigureerd (ADMIN_PASSWORD, SESSION_SECRET en ADMIN_TOTP_SECRET zijn verplicht in productie)." };

export default async function Login({ searchParams }: { searchParams: Promise<{ fout?: string }> }) {
  if (await currentAdmin()) redirect("/admin");
  const { fout } = await searchParams;
  const mfa = totpRequired();
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "var(--linen-2)", padding: "var(--s4)" }}>
      <form action={login} className="card" style={{ width: "min(100%, 400px)" }}>
        <p className="logo" style={{ marginBottom: "var(--s4)" }}><span className="logo-mark" aria-hidden="true" />beheer</p>
        <h1 style={{ fontSize: "var(--fs-xl)" }}>Inloggen</h1>
        {fout && <p className="alert alert-error" role="alert">{ERR[fout] ?? "Inloggen mislukt."}</p>}
        <div className="field"><label htmlFor="pw">Wachtwoord</label><input id="pw" name="password" type="password" autoComplete="current-password" required /></div>
        {mfa && <div className="field"><label htmlFor="code">Code uit authenticator-app</label><input id="code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" required /></div>}
        <button className="btn btn-block" type="submit">Inloggen</button>
        {IS_DEMO && adminPassword() === "demo-admin" && <p className="hint" style={{ marginTop: "var(--s3)" }}>Demo: wachtwoord <code>demo-admin</code>{mfa ? "" : ". MFA staat uit zolang ADMIN_TOTP_SECRET leeg is (in productie verplicht)."}</p>}
      </form>
    </div>
  );
}
