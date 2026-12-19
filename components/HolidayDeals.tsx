"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchInventory, type InventoryItem } from "../lib/api";
import { getVehicleDiscount } from "../lib/discounts";

const money = (n: number) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(n);

export default function HolidayDeals() {
  const [deals, setDeals] = useState<InventoryItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetchInventory({ type: "vehicle", limit: 100, sortBy: "created_at", sortOrder: "desc" })
      .then((res) => {
        if (!cancelled) {
          setDeals(res.data.filter((v) => getVehicleDiscount(v.attributes?.vin, v.price, v.attributes?.deal_price)));
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  if (deals.length === 0) return null;

  return (
    <section className="holiday-deals" id="holiday-deals">
      <div className="holiday-deals-inner">
        <span className="section-eyebrow holiday-eyebrow">🎁 HOLIDAY SPECIALS</span>
        <h2 className="section-headline holiday-title">Season Savings<br />On Select Vehicles</h2>
        <p className="section-body holiday-sub">
          Limited-time pricing on hand-picked vehicles, while they last. Tax &amp; licensing extra.
        </p>

        <div className="holiday-deal-grid">
          {deals.map((v) => {
            const d = getVehicleDiscount(v.attributes?.vin, v.price, v.attributes?.deal_price)!;
            return (
              <Link key={v.id} href={`/inventory/${v.slug}`} className="deal-card glass-card">
                <div className="deal-card-img">
                  <img
                    src={v.thumbnail || v.images?.[0]?.url || ""}
                    alt={v.thumbnail_alt || v.title}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="deal-badge">❄ {d.label || "Special Offer"}</span>
                </div>
                <div className="deal-card-body">
                  <h3 className="deal-card-title">{v.title}</h3>
                  <span className="deal-card-meta">
                    {v.attributes?.mileage
                      ? `${Number(v.attributes.mileage.replace(/[^\d]/g, "")).toLocaleString("en-CA")} km`
                      : ""}
                    {v.attributes?.drivetrain ? ` · ${v.attributes.drivetrain}` : ""}
                  </span>
                  <div className="deal-prices">
                    <span className="deal-price">{money(d.dealPrice)}</span>
                    {v.price ? <span className="deal-was">{money(v.price)}</span> : null}
                  </div>
                  {d.savings > 0 && <span className="deal-save">Save {money(d.savings)}</span>}
                  <span className="deal-cta">View Deal →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
