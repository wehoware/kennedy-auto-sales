import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import SoldGallery from '../../../components/SoldGallery';
import JsonLd from '../../../components/JsonLd';
import { getSoldVehicles, getSoldBySlug } from '../../../lib/sold';
import { getInventoryItems } from '../../../lib/data.server';
import { soldVehicleSchema, breadcrumbSchema } from '../../../lib/seo-schema';
import { sanitizeHtml, stripTags } from '../../../lib/sanitize';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

const money = (n: number) =>
  new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(n);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = getSoldBySlug(slug);
  if (!vehicle) return { title: 'Vehicle Not Found' };

  const description =
    stripTags(vehicle.description || '').slice(0, 160) ||
    `${vehicle.title} has been sold at Kennedy Auto Sales in Scarborough, ON. Browse our current inventory for similar vehicles.`;
  const ogImage = vehicle.images[0];

  return {
    title: `${vehicle.title} (Sold)`,
    description,
    alternates: { canonical: `/sold/${vehicle.slug}` },
    openGraph: {
      title: `${vehicle.title} (Sold) | Kennedy Auto Sales`,
      description,
      type: 'website',
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${vehicle.title} (Sold) | Kennedy Auto Sales`,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function SoldDetailPage({ params }: Props) {
  const { slug } = await params;
  const vehicle = getSoldBySlug(slug);
  if (!vehicle) notFound();

  const all = await getInventoryItems().catch(() => []);
  const available = all.slice(0, 4);

  const specs: { label: string; value: string }[] = [
    { label: 'Year', value: vehicle.year || 'N/A' },
    { label: 'Make', value: vehicle.make || 'N/A' },
    { label: 'Model', value: vehicle.model || 'N/A' },
    { label: 'Trim', value: vehicle.trim || 'N/A' },
    { label: 'Mileage', value: vehicle.odometer || 'N/A' },
    { label: 'Body Style', value: vehicle.bodyType || 'N/A' },
    { label: 'Engine', value: vehicle.engine || (vehicle.cylinders ? `${vehicle.cylinders} Cylinder` : 'N/A') },
    { label: 'Drivetrain', value: vehicle.drivetrain || 'N/A' },
    { label: 'Transmission', value: vehicle.transmission || 'N/A' },
    { label: 'Exterior Color', value: vehicle.exteriorColor || 'N/A' },
    { label: 'Doors', value: vehicle.doors || 'N/A' },
    { label: 'Seats', value: vehicle.seats || 'N/A' },
    { label: 'Condition', value: vehicle.condition || 'Used' },
    { label: 'VIN', value: vehicle.vin || 'N/A' },
    { label: 'Stock #', value: vehicle.stock || 'N/A' },
  ].filter((s) => s.value !== 'N/A');

  return (
    <>
      <JsonLd schema={soldVehicleSchema(vehicle)} />
      <JsonLd
        schema={breadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Recently Sold', url: '/#recently-sold' },
          { name: vehicle.title, url: `/sold/${vehicle.slug}` },
        ])}
      />
      <Navbar />

      <section className="subpage-section car-detail-section">
        <div className="car-detail-breadcrumb">
          <Link href="/#recently-sold">← Back to Recently Sold</Link>
        </div>

        <div className="car-detail-layout">
          <SoldGallery images={vehicle.images} title={vehicle.title} />

          <div className="car-detail-info glass-card">
            <div className="car-detail-header">
              <h1 className="car-detail-title">{vehicle.title}</h1>
              <div className="car-detail-header-side">
                <span className="sold-status-chip">SOLD</span>
              </div>
            </div>

            <div className="car-detail-price">
              {vehicle.price ? (
                <span className="sold-detail-price">Sold for {money(vehicle.price)}</span>
              ) : (
                <span className="sold-detail-price">This vehicle has been sold</span>
              )}
            </div>

            {(vehicle.asIs || vehicle.certified) && (
              <div className="car-badges">
                {vehicle.certified && <span className="inv-badge-claim inv-badge-gold">Certified</span>}
                {vehicle.asIs && <span className="inv-badge-claim inv-badge-gray">As-Is</span>}
              </div>
            )}

            <p className="car-detail-desc">
              This {vehicle.title} has found its new owner. Interested in a similar vehicle?
              Browse our current inventory or contact us and we will help you find what you need.
            </p>

            <div className="car-detail-actions">
              <Link href="/inventory" className="inv-cta">Browse Current Inventory →</Link>
              <Link href="/contact" className="inv-btn-secondary">Ask About Similar Vehicles</Link>
            </div>

            <div className="car-detail-specs">
              <h3>Specifications</h3>
              <div className="car-detail-specs-grid">
                {specs.map((s) => (
                  <div key={s.label} className="car-detail-spec-item">
                    <span className="inv-spec-label">{s.label}</span>
                    <span className="inv-spec-val">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {vehicle.description && (
          <div className="car-detail-content glass-card">
            <h3>About This Vehicle</h3>
            <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(vehicle.description) }} />
          </div>
        )}

        {available.length > 0 && (
          <div className="car-detail-recommended">
            <h2 className="car-detail-recommended-title">Currently available at Kennedy Auto Sales</h2>
            <div className="car-detail-recommended-grid">
              {available.map((v) => (
                <Link key={v.id} href={`/inventory/${v.slug}`} className="inv-card glass-card">
                  <div className="inv-card-img">
                    <img
                      src={v.thumbnail || v.images?.[0]?.url || ''}
                      alt={v.thumbnail_alt || v.title}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="inv-tag">{v.attributes?.body_type || 'Vehicle'}</span>
                  </div>
                  <div className="inv-card-body">
                    <h3 className="inv-card-title">{v.title}</h3>
                    <div className="inv-card-specs">
                      <span>{v.attributes?.year}</span>
                      {v.attributes?.mileage && (
                        <span>{Number(v.attributes.mileage.replace(/[^\d]/g, '')).toLocaleString('en-CA')} km</span>
                      )}
                    </div>
                    {v.price ? (
                      <span className="inv-card-price">{money(v.price)}</span>
                    ) : null}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      <Footer />
    </>
  );
}
