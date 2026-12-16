"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import SearchBox from "./SearchBox";
import { IconBag, IconClose, IconMenu } from "./Icons";

const NAV = [
  { href: "/shop", label: "Shop" },
  { href: "/cadeaus", label: "Cadeaus" },
  { href: "/gelegenheden", label: "Gelegenheden" },
  { href: "/ontwerp", label: "Ontwerp zelf" },
  { href: "/zakelijk", label: "Zakelijk" },
  { href: "/inspiratie", label: "Inspiratie" },
];

export default function Header() {
  const { count, ready } = useCart();
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [path]);
  return (
    <header className={`site-header${scrolled ? " scrolled" : ""}`}>
      <div className="container header-inner">
        <Link href="/" className="logo" aria-label="Limolama, naar de homepage"><span className="logo-mark" aria-hidden="true" />limolama</Link>
        <nav aria-label="Hoofdmenu" className={`main-nav${open ? " open" : ""}`} id="main-nav">
          {NAV.map((n) => <Link key={n.href} href={n.href} aria-current={path.startsWith(n.href) ? "page" : undefined}>{n.label}</Link>)}
          {open && <SearchBox className="search mobile" />}
        </nav>
        <div className="header-tools">
          <SearchBox />
          <Link href="/winkelwagen" className="icon-btn" aria-label={`Winkelwagen${ready && count ? `, ${count} artikelen` : ""}`}>
            <IconBag />{ready && count > 0 && <span className="cart-count">{count}</span>}
          </Link>
          <button className="icon-btn menu-toggle" aria-expanded={open} aria-controls="main-nav" aria-label={open ? "Menu sluiten" : "Menu openen"} onClick={() => setOpen(!open)}>
            {open ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>
    </header>
  );
}
