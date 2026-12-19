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
  listPrice?: number | null
): ResolvedDiscount | null {
  if (!vin) return null;
  const entry = map[vin.toUpperCase()];
  if (!entry || typeof entry.dealPrice !== "number" || entry.dealPrice <= 0) return null;
  const savings = listPrice ? Math.max(0, listPrice - entry.dealPrice) : 0;
  return { dealPrice: entry.dealPrice, label: entry.label, savings };
}
