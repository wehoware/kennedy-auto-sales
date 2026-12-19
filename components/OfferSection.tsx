import Link from "next/link";

export default function OfferSection() {
  return (
    <section className="offer-section" id="christmas-offer">
      <div className="offer-section-inner">
        <div className="offer-section-img">
          <img
            src="/assets/offer.jpeg"
            alt="Christmas Special Offer: free winter tires with every car purchase over $10,000 before tax at Kennedy Auto Sales, 1425 Kennedy Rd, Scarborough"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="offer-section-copy">
          <span className="section-eyebrow offer-eyebrow">🎄 CHRISTMAS SPECIAL OFFER</span>
          <h2 className="section-headline offer-title">Free Winter Tires</h2>
          <p className="section-body offer-sub">
            With every car purchase over $10,000 before tax. Drive into winter with
            confidence, on us.
          </p>
          <p className="offer-note">
            Visit us at 1425 Kennedy Rd, Kennedy &amp; Ellesmere, Scarborough.
          </p>
          <div className="offer-section-actions">
            <Link href="/inventory" className="offer-cta-btn">Browse Inventory</Link>
            <a href="tel:+14167278067" className="offer-cta-btn offer-cta-call">Call (416) 727-8067</a>
          </div>
        </div>
      </div>
    </section>
  );
}
