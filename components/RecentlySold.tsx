import Link from "next/link";
import { getSoldVehicles } from "../lib/sold";

export interface FeedSoldItem {
  title: string;
  price?: number | null;
  image?: string | null;
  href?: string;
}

const money = (n: number) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(n);

function SoldThumb({ image, title }: { image?: string | null; title: string }) {
  if (image) {
    return <img src={image} alt={title} loading="lazy" decoding="async" />;
  }
  return (
    <div className="sold-card-noimg" role="img" aria-label={`${title} - photo unavailable`}>
      <svg width="72" height="40" viewBox="0 0 72 40" fill="none" aria-hidden="true">
        <path
          d="M6 30V22c0-2 1-3.5 3-4l7-1.5L22 9c1-1.8 2.5-3 4.5-3h17c2.2 0 4.2 1.2 5.5 3l5.5 7.5 8 2c1.8.5 3 2 3 4v7.5"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="31" r="5" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="52" cy="31" r="5" stroke="currentColor" strokeWidth="2.5" />
        <path d="M25 31h22" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export default function RecentlySold({ feedSold = [] }: { feedSold?: FeedSoldItem[] }) {
  const seed = getSoldVehicles();
  const cards = [
    ...feedSold.map((v) => ({
      key: `feed-${v.title}`,
      title: v.title,
      price: v.price,
      image: v.image,
      href: v.href || "/inventory",
    })),
    ...seed.map((v) => ({
      key: `seed-${v.slug}`,
      title: v.title,
      price: v.price,
      image: v.images[0] || null,
      href: `/sold/${v.slug}`,
    })),
  ];
  if (!cards.length) return null;

  return (
    <section className="sold-section" id="recently-sold">
      <div className="sold-inner">
        <span className="section-eyebrow sold-eyebrow">RECENTLY SOLD</span>
        <h2 className="section-headline sold-title">Gone to Good Homes</h2>
        <p className="section-body sold-sub">
          These vehicles already found new owners. Inventory moves fast at Kennedy Auto Sales.
          If you see something you like, act quickly.
        </p>
        <div className="sold-strip">
          {cards.map((v) => (
            <Link key={v.key} href={v.href} className="sold-card">
              <div className="sold-card-img">
                <SoldThumb image={v.image} title={v.title} />
                <span className="sold-stamp">SOLD</span>
              </div>
              <div className="sold-card-body">
                <h3 className="sold-card-title">{v.title}</h3>
                {v.price ? <span className="sold-card-price">Sold for {money(v.price)}</span> : null}
              </div>
            </Link>
          ))}
          <Link href="/contact" className="sold-card sold-cta-card">
            <span className="sold-cta-title">Looking for something specific?</span>
            <span className="sold-cta-sub">Tell us what you need, we will source it for you.</span>
            <span className="sold-cta-link">Contact us →</span>
          </Link>
        </div>
        <p className="sold-count">{cards.length} vehicles recently sold and counting</p>
      </div>
    </section>
  );
}
