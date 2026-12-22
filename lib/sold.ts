import soldSeed from "./sold-vehicles.json";

export interface SoldVehicle {
  slug: string;
  title: string;
  price?: number | null;
  images: string[];
  description?: string | null;
  year?: string;
  make?: string;
  model?: string;
  trim?: string;
  bodyType?: string;
  engine?: string;
  drivetrain?: string;
  transmission?: string;
  cylinders?: string;
  exteriorColor?: string;
  doors?: string;
  seats?: string;
  condition?: string;
  odometer?: string;
  vin?: string;
  stock?: string;
  asIs?: boolean;
  certified?: boolean;
}

const soldVehicles = soldSeed as SoldVehicle[];

export function getSoldVehicles(): SoldVehicle[] {
  return soldVehicles;
}

export function getSoldBySlug(slug: string): SoldVehicle | undefined {
  return soldVehicles.find((v) => v.slug === slug);
}
