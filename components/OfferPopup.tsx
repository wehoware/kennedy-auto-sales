"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import offer from "../lib/offer.json";

const STORAGE_KEY = "kas-offer-seen";
const SHOW_DELAY_MS = 1200;

function OfferPopupInner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(STORAGE_KEY)) return;
    const t = setTimeout(() => {
      setOpen(true);
      sessionStorage.setItem(STORAGE_KEY, "1");
    }, SHOW_DELAY_MS);
    return () => clearTimeout(t);
  }, []);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close]);

  if (!open) return null;

  return (
    <div
      className="offer-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={offer.ariaLabel}
      onClick={close}
    >
      <div className="offer-modal" onClick={(e) => e.stopPropagation()}>
        <button className="offer-close" onClick={close} aria-label="Close offer">
          ✕
        </button>
        <img
          src={offer.image}
          alt={offer.imageAlt}
          className="offer-img"
        />
        <div className="offer-actions">
          <Link href="/inventory" className="offer-cta" onClick={close}>
            Browse Inventory
          </Link>
          <a href="tel:+14167278067" className="offer-cta offer-cta-call">
            Call (416) 727-8067
          </a>
        </div>
      </div>
    </div>
  );
}

export default function OfferPopup() {
  if (!offer.enabled || !offer.popupEnabled) return null;
  return <OfferPopupInner />;
}
