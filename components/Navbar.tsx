"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ChristmasLights from "./ChristmasLights";

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [daysToXmas, setDaysToXmas] = useState<number | null>(null);

  useEffect(() => {
    const now = new Date();
    const xmas = new Date(now.getFullYear(), 11, 25);
    if (now.getTime() > xmas.getTime()) xmas.setFullYear(xmas.getFullYear() + 1);
    setDaysToXmas(Math.ceil((xmas.getTime() - now.getTime()) / 86400000));
  }, []);

  useEffect(() => {
    const navEl = document.getElementById("navbar");
    const headerWrap = document.querySelector(".navbar-header-wrap") as HTMLElement | null;
    const onScroll = () => {
      const scrolled = window.scrollY > 80;
      if (navEl) navEl.classList.toggle("scrolled", scrolled);
      if (headerWrap) headerWrap.classList.toggle("scrolled", scrolled);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <div className="navbar-header-wrap">
        <div className="top-banner">
          <a href="/#holiday-deals" className="top-banner-text">
            ❄ Holiday Specials, limited-time savings on select vehicles
            {daysToXmas !== null && daysToXmas <= 60 && (
              <span className="top-banner-countdown">
                {daysToXmas === 0 ? " · 🎄 Merry Christmas!" : ` · 🎄 ${daysToXmas} days to go`}
              </span>
            )}
          </a>
        </div>
        <ChristmasLights />
        <nav className="navbar" id="navbar">
          <span className="nav-logo" style={isHome ? undefined : { opacity: 1, transform: "none" }}>🎄 Kennedy Auto Sales</span>
          <div className="nav-links" style={isHome ? undefined : { opacity: 1, transform: "none" }}>
            <Link href="/" className="nav-link">Home</Link>
            <Link href="/inventory" className="nav-link">Inventory <span className="nav-blink-dot" /></Link>
            <Link href="/blogs" className="nav-link">Blogs</Link>
            <Link href="/about" className="nav-link">About</Link>
            <Link href="/contact" className="nav-link">Contact</Link>
          </div>
          <a href="tel:+14167278067" className="profile-btn glass-pill" style={isHome ? undefined : { opacity: 1, transform: "none" }}>
            <span className="pulse-dot" /> Call Now
          </a>
          <button
            className="nav-hamburger"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span className={`hamburger-line ${menuOpen ? "open" : ""}`} />
            <span className={`hamburger-line ${menuOpen ? "open" : ""}`} />
            <span className={`hamburger-line ${menuOpen ? "open" : ""}`} />
          </button>
        </nav>
      </div>

      <div className={`mobile-menu-overlay ${menuOpen ? "open" : ""}`} onClick={() => setMenuOpen(false)} />

      <aside className={`mobile-menu ${menuOpen ? "open" : ""}`}>
        <div className="mobile-menu-header">
          <span className="mobile-menu-logo">🎄 Kennedy Auto Sales</span>
          <button
            className="mobile-menu-close"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          >
            ✕
          </button>
        </div>
        <nav className="mobile-menu-links">
          <Link href="/" className="mobile-menu-link">Home</Link>
          <Link href="/inventory" className="mobile-menu-link">Inventory</Link>
          <Link href="/blogs" className="mobile-menu-link">Blogs</Link>
          <Link href="/about" className="mobile-menu-link">About</Link>
          <Link href="/contact" className="mobile-menu-link">Contact</Link>
        </nav>
        <a href="tel:+14167278067" className="mobile-menu-cta">
          <span className="pulse-dot" /> Call Now
        </a>
      </aside>
    </>
  );
}
