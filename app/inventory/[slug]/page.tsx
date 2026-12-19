import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getVehicleBySlug, getInventoryItems } from '../../../lib/data.server';
import { vehicleSchema, breadcrumbSchema } from '../../../lib/seo-schema';
import { stripTags } from '../../../lib/sanitize';
import JsonLd from '../../../components/JsonLd';
import CarDetailClient from './car-detail-client';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const data = await getVehicleBySlug(slug);
    if (!data) return { title: 'Vehicle Not Found' };
    const { item } = data;
    const a = item.attributes ?? {};
    const price =
      item.price_visible && item.price
        ? new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(item.price)
        : null;
    const parts = [
      `${a.year ?? ''} ${a.make ?? ''} ${a.model ?? ''}`.trim() || item.title,
      price ? `for ${price}` : null,
      a.mileage ? `${Number(a.mileage.replace(/[^\d]/g, '')).toLocaleString('en-CA')} km` : null,
    ].filter(Boolean);
    const description =
      stripTags(item.description || '') ||
      `${parts.join(', ')} at Kennedy Auto Sales in Scarborough, ON. View photos, specs, and CARFAX report.`;
    const ogImage = item.thumbnail || item.images?.[0]?.url;

    return {
      title: item.title,
      description,
      alternates: { canonical: `/inventory/${item.slug}` },
      openGraph: {
        title: `${item.title} | Kennedy Auto Sales`,
        description,
        type: 'website',
        images: ogImage ? [{ url: ogImage }] : undefined,
      },
      twitter: {
        card: 'summary_large_image',
        title: `${item.title} | Kennedy Auto Sales`,
        description,
        images: ogImage ? [ogImage] : undefined,
      },
    };
  } catch {
    return { title: 'Vehicle Details' };
  }
}

export default async function CarDetailPage({ params }: Props) {
  const { slug } = await params;
  const data = await getVehicleBySlug(slug);
  if (!data) notFound();

  const all = await getInventoryItems().catch(() => []);
  const recommended = all.filter((v) => v.slug !== slug).slice(0, 4);

  return (
    <>
      <JsonLd schema={vehicleSchema(data.item)} />
      <JsonLd
        schema={breadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Inventory', url: '/inventory' },
          { name: data.item.title, url: `/inventory/${data.item.slug}` },
        ])}
      />
      <CarDetailClient item={data.item} recommended={recommended} />
    </>
  );
}
