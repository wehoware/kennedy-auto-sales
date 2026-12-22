import Link from "next/link";
import offer from "../lib/offer.json";

export default function OfferSection() {
  if (!offer.enabled) return null;

  return (
    <section className="offer-section" id="christmas-offer">
      <div className="offer-section-inner">
        <div className="offer-section-img">
          <img
            src={offer.image}
            alt={offer.imageAlt}
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="offer-section-copy">
          <span className="section-eyebrow offer-eyebrow">{offer.eyebrow}</span>
          <h2 className="section-headline offer-title">{offer.headline}</h2>
          <p className="section-body offer-sub">{offer.subline}</p>
          <p className="offer-note">{offer.note}</p>
          <div className="offer-section-actions">
            <Link href="/inventory" className="offer-cta-btn">Browse Inventory</Link>
            <a href="tel:+14167278067" className="offer-cta-btn offer-cta-call">Call (416) 727-8067</a>
          </div>
        </div>
      </div>
    </section>
  );
}
