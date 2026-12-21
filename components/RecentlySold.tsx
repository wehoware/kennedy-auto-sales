import Link from "next/link";
import soldSeed from "../lib/sold-vehicles.json";

export interface SoldVehicle {
  title: string;
  price?: number | null;
  image?: string | null;
}

const money = (n: number) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(n);

export default function RecentlySold({ feedSold = [] }: { feedSold?: SoldVehicle[] }) {
  const items = [...feedSold, ...(soldSeed as SoldVehicle[])].filter((v) => v.image);
  if (!items.length) return null;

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
          {items.map((v) => (
            <div key={v.title} className="sold-card">
              <div className="sold-card-img">
                <img src={v.image!} alt={v.title} loading="lazy" decoding="async" />
                <span className="sold-stamp">SOLD</span>
              </div>
              <div className="sold-card-body">
                <h3 className="sold-card-title">{v.title}</h3>
                {v.price ? <span className="sold-card-price">Sold for {money(v.price)}</span> : null}
              </div>
            </div>
          ))}
          <Link href="/contact" className="sold-card sold-cta-card">
            <span className="sold-cta-title">Looking for something specific?</span>
            <span className="sold-cta-sub">Tell us what you need, we will source it for you.</span>
            <span className="sold-cta-link">Contact us →</span>
          </Link>
        </div>
        <p className="sold-count">{items.length} vehicles recently sold and counting</p>
      </div>
    </section>
  );
}
