import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="logo" style={{ color: "var(--linen)" }}><span className="logo-mark" aria-hidden="true" />limolama</Link>
            <p style={{ marginTop: "var(--s3)", maxWidth: "32ch" }}>Persoonlijk gemaakt. Uniek voor jou.</p>
          </div>
          <div>
            <h3>Shoppen</h3>
            <ul>
              <li><Link href="/shop">Alle producten</Link></li>
              <li><Link href="/cadeaus">Cadeau-hulp</Link></li>
              <li><Link href="/gelegenheden">Gelegenheden</Link></li>
              <li><Link href="/materialen">Materialen</Link></li>
              <li><Link href="/zakelijk">Zakelijk bestellen</Link></li>
            </ul>
          </div>
          <div>
            <h3>Service</h3>
            <ul>
              <li><Link href="/bestelling-volgen">Bestelling volgen</Link></li>
              <li><Link href="/mijn-ontwerpen">Mijn ontwerpen</Link></li>
              <li><Link href="/veelgestelde-vragen">Veelgestelde vragen</Link></li>
              <li><Link href="/verzending-en-retourneren">Verzending en retourneren</Link></li>
              <li><Link href="/herroepen">Overeenkomst herroepen</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h3>Limolama</h3>
            <ul>
              <li><Link href="/over-ons">Over ons</Link></li>
              <li><Link href="/inspiratie">Inspiratie</Link></li>
              <li><Link href="/mijn-account">Mijn account</Link></li>
              <li><Link href="/privacy">Privacyverklaring</Link></li>
              <li><Link href="/algemene-voorwaarden">Algemene voorwaarden</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Limolama · KvK en btw-nummer volgen bij livegang</span>
          <span>Alle prijzen inclusief btw · Betalen via iDEAL | Wero, Bancontact, creditcard, Apple Pay, Google Pay en PayPal (na koppeling betaalprovider)</span>
        </div>
      </div>
    </footer>
  );
}
