import badges from "./vehicle-badges.json";

export interface VehicleBadges {
  noAccidents: boolean;
  oneOwner: boolean;
  certified: boolean;
  asIs: boolean;
  highlights: string[];
  alerts: string[];
}

interface BadgeEntry {
  noAccidents?: boolean;
  oneOwner?: boolean;
  certified?: boolean;
  asIs?: boolean;
  highlights?: string[];
  alerts?: string[];
}

type BadgeMap = Record<string, BadgeEntry>;

const map = badges as BadgeMap;

export function getVehicleBadges(vin?: string | null): VehicleBadges | null {
  if (!vin) return null;
  const entry = map[vin.toUpperCase()];
  if (!entry) return null;
  return {
    noAccidents: entry.noAccidents === true,
    oneOwner: entry.oneOwner === true,
    certified: entry.certified === true,
    asIs: entry.asIs === true,
    highlights: entry.highlights ?? [],
    alerts: entry.alerts ?? [],
  };
}
