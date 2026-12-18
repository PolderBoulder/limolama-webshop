import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CartProvider } from "@/components/CartProvider";
import { IS_DEMO } from "@/lib/catalog";

// Catalogus en prijzen komen uit de database: altijd actueel renderen (en geen database nodig tijdens de build).
export const dynamic = "force-dynamic";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <a href="#main" className="skip-link">Naar de inhoud</a>
      {IS_DEMO && (
        <div className="demo-bar" role="note"><strong>Demo-omgeving.</strong> Prijzen zijn voorbeeldprijzen en bestellingen worden niet gemaakt of verzonden.</div>
      )}
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </CartProvider>
  );
}
