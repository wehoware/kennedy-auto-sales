import discounts from "./discounts.json";

export interface VehicleDiscount {
  dealPrice: number;
  label?: string;
}

export interface ResolvedDiscount extends VehicleDiscount {
  savings: number;
}

type DiscountMap = Record<string, VehicleDiscount>;

const map = discounts as DiscountMap;

export function getVehicleDiscount(
  vin?: string | null,
  listPrice?: number | null,
  feedDealPrice?: string | number | null
): ResolvedDiscount | null {
  if (!vin) return null;
  const entry = map[vin.toUpperCase()];
  const feed = typeof feedDealPrice === "string" ? parseFloat(feedDealPrice) : feedDealPrice;
  const dealPrice =
    feed && feed > 0
      ? feed
      : entry && typeof entry.dealPrice === "number" && entry.dealPrice > 0
        ? entry.dealPrice
        : null;
  if (!dealPrice) return null;
  const savings = listPrice ? Math.max(0, listPrice - dealPrice) : 0;
  return { dealPrice, label: entry?.label, savings };
}
