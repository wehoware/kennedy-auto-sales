import { SITE_URL, getCanonicalUrl } from "./site";
import type { InventoryDetailItem } from "./api";

export const DEALER = {
  name: "Kennedy Auto Sales",
  telephone: "+1-416-727-8067",
  streetAddress: "1425 Kennedy Rd",
  addressLocality: "Scarborough",
  addressRegion: "ON",
  postalCode: "M1P 2L6",
  addressCountry: "CA",
} as const;

export function autoDealerSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    name: DEALER.name,
    url: SITE_URL,
    telephone: DEALER.telephone,
    address: {
      "@type": "PostalAddress",
      streetAddress: DEALER.streetAddress,
      addressLocality: DEALER.addressLocality,
      addressRegion: DEALER.addressRegion,
      postalCode: DEALER.postalCode,
      addressCountry: DEALER.addressCountry,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "09:00",
        closes: "20:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Sunday",
        opens: "11:00",
        closes: "18:00",
      },
    ],
    priceRange: "$$",
  };
}

export function vehicleSchema(item: InventoryDetailItem) {
  const a = item.attributes ?? {};
  const images = item.images?.map((i) => i.url).filter(Boolean) ?? [];
  const mileageNum = a.mileage ? Number(a.mileage.replace(/[^\d]/g, "")) : NaN;

  return {
    "@context": "https://schema.org",
    "@type": "Car",
    name: item.title,
    url: getCanonicalUrl(`/inventory/${item.slug}`),
    image: images.length ? images : item.thumbnail ? [item.thumbnail] : undefined,
    brand: a.make ? { "@type": "Brand", name: a.make } : undefined,
    model: a.model,
    vehicleModelDate: a.year,
    bodyType: a.body_type,
    color: a.exterior_color,
    vehicleTransmission: a.transmission,
    driveWheelConfiguration: a.drivetrain,
    fuelType: a.fuel_type,
    vehicleInteriorColor: a.interior_color,
    numberOfDoors: a.doors ? Number(a.doors) : undefined,
    seatingCapacity: a.seats ? Number(a.seats) : undefined,
    vehicleIdentificationNumber: a.vin,
    stockNumber: a.stock_number,
    itemCondition: "https://schema.org/UsedCondition",
    mileageFromOdometer: Number.isNaN(mileageNum)
      ? undefined
      : { "@type": "QuantitativeValue", value: mileageNum, unitCode: "KMT" },
    offers:
      item.price_visible && item.price
        ? {
            "@type": "Offer",
            price: item.price,
            priceCurrency: item.currency || "CAD",
            availability: item.quantity > 0 ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
            url: getCanonicalUrl(`/inventory/${item.slug}`),
            seller: {
              "@type": "AutoDealer",
              name: DEALER.name,
              telephone: DEALER.telephone,
              address: {
                "@type": "PostalAddress",
                streetAddress: DEALER.streetAddress,
                addressLocality: DEALER.addressLocality,
                addressRegion: DEALER.addressRegion,
                postalCode: DEALER.postalCode,
                addressCountry: DEALER.addressCountry,
              },
            },
          }
        : undefined,
  };
}


export function soldVehicleSchema(vehicle: {
  slug: string;
  title: string;
  price?: number | null;
  images: string[];
  year?: string;
  make?: string;
  model?: string;
  bodyType?: string;
  exteriorColor?: string;
  transmission?: string;
  drivetrain?: string;
  doors?: string;
  seats?: string;
  stock?: string;
  odometer?: string;
}) {
  const mileageNum = vehicle.odometer ? Number(vehicle.odometer.replace(/[^\d]/g, "")) : NaN;
  return {
    "@context": "https://schema.org",
    "@type": "Car",
    name: vehicle.title,
    url: getCanonicalUrl(`/sold/${vehicle.slug}`),
    image: vehicle.images.length
      ? vehicle.images.map((u) => (u.startsWith("http") ? u : `${SITE_URL}${u}`))
      : undefined,
    brand: vehicle.make ? { "@type": "Brand", name: vehicle.make } : undefined,
    model: vehicle.model,
    vehicleModelDate: vehicle.year,
    bodyType: vehicle.bodyType,
    color: vehicle.exteriorColor,
    vehicleTransmission: vehicle.transmission,
    driveWheelConfiguration: vehicle.drivetrain,
    stockNumber: vehicle.stock,
    numberOfDoors: vehicle.doors ? Number(vehicle.doors) : undefined,
    seatingCapacity: vehicle.seats ? Number(vehicle.seats) : undefined,
    itemCondition: "https://schema.org/UsedCondition",
    mileageFromOdometer: Number.isNaN(mileageNum)
      ? undefined
      : { "@type": "QuantitativeValue", value: mileageNum, unitCode: "KMT" },
    offers: {
      "@type": "Offer",
      price: vehicle.price ?? undefined,
      priceCurrency: vehicle.price ? "CAD" : undefined,
      availability: "https://schema.org/SoldOut",
      url: getCanonicalUrl(`/sold/${vehicle.slug}`),
      seller: {
        "@type": "AutoDealer",
        name: DEALER.name,
        telephone: DEALER.telephone,
      },
    },
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: getCanonicalUrl(it.url),
    })),
  };
}
