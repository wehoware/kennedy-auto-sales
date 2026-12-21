"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Dropdown from '../../components/Dropdown';
import { useCompare, type Vehicle } from '../../lib/useCompare';
import { getVehicleBadges } from '../../lib/vehicle-badges';
import { getVehicleDiscount } from '../../lib/discounts';
import Pagination from '../../components/Pagination';

const ITEMS_PER_PAGE = 9;

const sortOptions = [
  { value: 'created_at:desc', label: 'Newest First' },
  { value: 'created_at:asc', label: 'Oldest First' },
  { value: 'price:asc', label: 'Price: Low to High' },
  { value: 'price:desc', label: 'Price: High to Low' },
  { value: 'title:asc', label: 'Title: A to Z' },
  { value: 'title:desc', label: 'Title: Z to A' },
];

type FilterState = {
  search: string;
  category: string[];
  bodyType: string[];
  brand: string[];
  transmission: string[];
  drivetrain: string[];
  colors: string[];
  fuel: string[];
  doors: string[];
  seats: string[];
  condition: string[];
  featured: boolean;
};

const defaultFilters: FilterState = {
  search: '',
  category: [],
  bodyType: [],
  brand: [],
  transmission: [],
  drivetrain: [],
  colors: [],
  fuel: [],
  doors: [],
  seats: [],
  condition: [],
  featured: false,
};

function FilterSection({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="filter-section">
      <button className="filter-section-header" onClick={() => setOpen(!open)}>
        <span>{title}</span>
        <span className={`filter-chevron ${open ? 'open' : ''}`}>▾</span>
      </button>
      {open && <div className="filter-section-body">{children}</div>}
    </div>
  );
}

function CheckboxFilter({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="filter-checkbox">
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span>{label}</span>
    </label>
  );
}

export default function InventoryClient({ initialVehicles, initialError = null }: { initialVehicles: Vehicle[]; initialError?: string | null }) {
  const { compareList, addToCompare, removeFromCompare, isInCompare, maxReached, mounted } = useCompare();
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [sortBy, setSortBy] = useState('created_at:desc');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [allVehicles] = useState<Vehicle[]>(initialVehicles);
  const [loading] = useState(false);
  const [error] = useState<string | null>(initialError);

  useEffect(() => {
    if (mobileFiltersOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileFiltersOpen]);
  const [searchInput, setSearchInput] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => {
      setFilters((prev) => ({ ...prev, search: searchInput }));
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  const uniqueValues = useMemo(() => {
    const getAttr = (key: string) =>
      [...new Set(allVehicles.map((v) => v.attributes?.[key]).filter(Boolean) as string[])].sort();
    const getCats = () =>
      [...new Set(allVehicles.map((v) => v.category?.name).filter(Boolean) as string[])].sort();
    return {
      categories: getCats(),
      bodyTypes: getAttr('body_type'),
      brands: getAttr('make'),
      transmissions: getAttr('transmission'),
      drivetrains: getAttr('drivetrain'),
      colors: getAttr('exterior_color'),
      fuels: getAttr('fuel_type'),
      doors: getAttr('doors'),
      seats: getAttr('seats'),
      conditions: getAttr('condition'),
    };
  }, [allVehicles]);

  const toggleArrayFilter = (key: keyof FilterState, value: string) => {
    setFilters((prev) => {
      const arr = prev[key] as string[];
      return {
        ...prev,
        [key]: arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value],
      };
    });
  };

  const filtered = useMemo(() => {
    let result = allVehicles.filter((v) => {
      if (/sold/i.test(v.status || '')) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const haystack = `${v.title} ${v.attributes?.make || ''} ${v.attributes?.model || ''} ${v.attributes?.body_type || ''} ${v.attributes?.fuel_type || ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (filters.category.length && !filters.category.includes(v.category?.name || '')) return false;
      if (filters.bodyType.length && !filters.bodyType.includes(v.attributes?.body_type || '')) return false;
      if (filters.brand.length && !filters.brand.includes(v.attributes?.make || '')) return false;
      if (filters.transmission.length && !filters.transmission.includes(v.attributes?.transmission || '')) return false;
      if (filters.drivetrain.length && !filters.drivetrain.includes(v.attributes?.drivetrain || '')) return false;
      if (filters.colors.length && !filters.colors.includes(v.attributes?.exterior_color || '')) return false;
      if (filters.fuel.length && !filters.fuel.includes(v.attributes?.fuel_type || '')) return false;
      if (filters.doors.length && !filters.doors.includes(v.attributes?.doors || '')) return false;
      if (filters.seats.length && !filters.seats.includes(v.attributes?.seats || '')) return false;
      if (filters.condition.length && !filters.condition.includes(v.attributes?.condition || '')) return false;
      if (filters.featured && !v.featured) return false;
      return true;
    });

    const [sortField, sortDir] = sortBy.split(':');
    result = [...result].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'price') {
        cmp = (a.price ?? 0) - (b.price ?? 0);
      } else if (sortField === 'title') {
        cmp = a.title.localeCompare(b.title);
      } else if (sortField === 'created_at') {
        cmp = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [allVehicles, filters, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, sortBy]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search) count++;
    count += filters.category.length + filters.bodyType.length + filters.brand.length +
      filters.transmission.length + filters.drivetrain.length + filters.colors.length +
      filters.fuel.length + filters.doors.length + filters.seats.length + filters.condition.length;
    if (filters.featured) count++;
    return count;
  }, [filters]);

  const clearAllFilters = () => {
    setFilters(defaultFilters);
    setSearchInput('');
    setCurrentPage(1);
  };

  const handleCompare = (v: Vehicle) => {
    if (isInCompare(v.id)) {
      removeFromCompare(v.id);
    } else {
      addToCompare(v);
    }
  };

  const formatPrice = (v: Vehicle) => {
    if (!v.price_visible) return 'Contact for pricing';
    if (v.price_label) return v.price_label;
    if (v.price === null) return 'Contact for pricing';
    if (v.price === 0) return 'Free';
    return new Intl.NumberFormat('en-CA', { style: 'currency', currency: v.currency || 'CAD', maximumFractionDigits: 0 }).format(v.price);
  };

  const formatMileage = (v: Vehicle) => {
    const m = v.attributes?.mileage;
    if (!m) return 'N/A';
    const num = parseInt(m, 10);
    if (isNaN(num)) return m;
    return `${num.toLocaleString()} KM`;
  };

  const formatMoney = (n: number) =>
    new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(n);

  const sidebar = (
    <aside className="inv-sidebar">
      <div className="inv-sidebar-header">
        <h3>Filters</h3>
        {activeFilterCount > 0 && (
          <button className="inv-sidebar-clear" onClick={clearAllFilters}>
            Clear All ({activeFilterCount})
          </button>
        )}
      </div>

      <div className="inv-sidebar-search">
        <input
          type="text"
          placeholder="Search vehicles..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
      </div>

      <FilterSection title="Category">
        {uniqueValues.categories.map((c) => (
          <CheckboxFilter
            key={c}
            label={c}
            checked={filters.category.includes(c)}
            onChange={() => toggleArrayFilter('category', c)}
          />
        ))}
      </FilterSection>

      <FilterSection title="Body Type">
        {uniqueValues.bodyTypes.map((b) => (
          <CheckboxFilter
            key={b}
            label={b}
            checked={filters.bodyType.includes(b)}
            onChange={() => toggleArrayFilter('bodyType', b)}
          />
        ))}
      </FilterSection>

      <FilterSection title="Brand">
        {uniqueValues.brands.map((b) => (
          <CheckboxFilter
            key={b}
            label={b}
            checked={filters.brand.includes(b)}
            onChange={() => toggleArrayFilter('brand', b)}
          />
        ))}
      </FilterSection>

      <FilterSection title="Transmission" defaultOpen={false}>
        {uniqueValues.transmissions.map((t) => (
          <CheckboxFilter
            key={t}
            label={t}
            checked={filters.transmission.includes(t)}
            onChange={() => toggleArrayFilter('transmission', t)}
          />
        ))}
      </FilterSection>

      <FilterSection title="Drivetrain" defaultOpen={false}>
        {uniqueValues.drivetrains.map((p) => (
          <CheckboxFilter
            key={p}
            label={p}
            checked={filters.drivetrain.includes(p)}
            onChange={() => toggleArrayFilter('drivetrain', p)}
          />
        ))}
      </FilterSection>

      <FilterSection title="Ext. Colors" defaultOpen={false}>
        {uniqueValues.colors.map((c) => (
          <CheckboxFilter
            key={c}
            label={c}
            checked={filters.colors.includes(c)}
            onChange={() => toggleArrayFilter('colors', c)}
          />
        ))}
      </FilterSection>

      <FilterSection title="Fuel">
        {uniqueValues.fuels.map((f) => (
          <CheckboxFilter
            key={f}
            label={f}
            checked={filters.fuel.includes(f)}
            onChange={() => toggleArrayFilter('fuel', f)}
          />
        ))}
      </FilterSection>

      <FilterSection title="Doors" defaultOpen={false}>
        {uniqueValues.doors.map((d) => (
          <CheckboxFilter
            key={d}
            label={`${d} Doors`}
            checked={filters.doors.includes(d)}
            onChange={() => toggleArrayFilter('doors', d)}
          />
        ))}
      </FilterSection>

      <FilterSection title="Seats" defaultOpen={false}>
        {uniqueValues.seats.map((s) => (
          <CheckboxFilter
            key={s}
            label={`${s} Seats`}
            checked={filters.seats.includes(s)}
            onChange={() => toggleArrayFilter('seats', s)}
          />
        ))}
      </FilterSection>

      <FilterSection title="Condition" defaultOpen={false}>
        {uniqueValues.conditions.map((c) => (
          <CheckboxFilter
            key={c}
            label={c}
            checked={filters.condition.includes(c)}
            onChange={() => toggleArrayFilter('condition', c)}
          />
        ))}
      </FilterSection>

      <FilterSection title="Options" defaultOpen={false}>
        <CheckboxFilter
          label="Featured Only"
          checked={filters.featured}
          onChange={() => setFilters({ ...filters, featured: !filters.featured })}
        />
      </FilterSection>
    </aside>
  );

  return (
    <>
      <Navbar />

      <section className="subpage-section inv-page-section">
        <div className="subpage-header">
          <span className="section-eyebrow">BROWSE VEHICLES</span>
          <h1 className="subpage-title">Our Inventory</h1>
          <p className="subpage-subtitle">{loading ? 'Loading vehicles…' : `${allVehicles.length} vehicles available. Find your perfect match.`}</p>
        </div>

        {error && (
          <div className="inv-error-state">
            <p>Failed to load inventory: {error}</p>
            <button onClick={() => window.location.reload()}>Retry</button>
          </div>
        )}

        {!error && (
          <div className="inv-layout">
            {sidebar}

            <div className="inv-main">
              <div className="inventory-toolbar">
                <div className="inventory-count">
                  {loading ? 'Loading…' : `${filtered.length} Vehicles`}
                  {activeFilterCount > 0 && <span className="inv-filter-count"> · {activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''} active</span>}
                </div>
                <div className="inventory-sort">
                  <span className="sort-label">Sort by:</span>
                  <Dropdown
                    options={sortOptions}
                    value={sortBy}
                    onChange={setSortBy}
                    className="sort-dropdown"
                    ariaLabel="Sort vehicles"
                  />
                </div>
                <button
                  className="inv-mobile-filter-toggle"
                  onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
                >
                  Filters ({activeFilterCount})
                </button>
              </div>

              {mobileFiltersOpen && (
                <div className="inv-mobile-filters-overlay" onClick={() => setMobileFiltersOpen(false)}>
                  <div className="inv-mobile-filters" onClick={(e) => e.stopPropagation()}>
                    <div className="inv-mobile-filters-header">
                      <h3>Filters</h3>
                      <button className="inv-mobile-filters-close" onClick={() => setMobileFiltersOpen(false)}>✕</button>
                    </div>
                    <div className="inv-mobile-filters-body">
                      {sidebar}
                    </div>
                    <div className="inv-mobile-filters-footer">
                      <button className="inv-mobile-filters-clear" onClick={clearAllFilters}>Clear All</button>
                      <button className="inv-mobile-filters-apply" onClick={() => setMobileFiltersOpen(false)}>
                        Show {filtered.length} Vehicles
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {loading ? (
                <div className="inv-loading-grid">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="inv-card-skeleton">
                      <div className="skeleton-img" />
                      <div className="skeleton-body">
                        <div className="skeleton-line w-60" />
                        <div className="skeleton-line w-40" />
                        <div className="skeleton-line w-80" />
                        <div className="skeleton-line w-50" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <div className="inv-no-results">
                  <p>No vehicles match your filters.</p>
                  <button onClick={clearAllFilters}>Clear All Filters</button>
                </div>
              ) : (
                <div className="inventory-grid">
                  {paginated.map((v) => {
                    const selected = mounted && isInCompare(v.id);
                    const disabled = !selected && maxReached;
                    const a = v.attributes;
                    const engine = a?.engine_size
                      ? `${a.engine_size.replace(/L$/i, '')}L${a.cylinders ? ` ${a.cylinders}Cyl` : ''}`
                      : null;
                    const stock = a?.stock_number || v.sku;
                    const photoCount = v.images?.length || 0;
                    const badges = getVehicleBadges(a?.vin);
                    const deal = getVehicleDiscount(a?.vin, v.price, a?.deal_price);
                    const showBadges = a?.carfax_url || a?.certified || a?.as_is || badges?.noAccidents || badges?.oneOwner || badges?.certified || badges?.asIs || badges?.highlights.length || badges?.alerts.length;
                    return (
                      <div key={v.id} className="inv-card glass-card">
                        <div className="inv-card-img">
                          <img src={v.thumbnail || v.images?.[0]?.url || 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=80'} alt={v.thumbnail_alt || v.title} loading="lazy" decoding="async" />
                          {photoCount > 0 && (
                            <span className="inv-photo-count">
                              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>
                              {photoCount}
                            </span>
                          )}
                          {deal && <span className="inv-deal-badge">❄ {deal.label || 'Special Offer'}</span>}
                          {v.featured && <span className="inv-new-badge">Featured</span>}
                          {selected && <span className="inv-selected-badge">✓ Selected</span>}
                        </div>
                        <div className="inv-card-body">
                          <h3 className="inv-name">{v.title}</h3>
                          {a?.vin && <p className="inv-vin">VIN: {a.vin}</p>}
                          <div className="inv-pills">
                            {a?.body_type && <span className="inv-pill">{a.body_type}</span>}
                            {engine && <span className="inv-pill">{engine}</span>}
                            {a?.exterior_color && <span className="inv-pill">{a.exterior_color}</span>}
                            {a?.transmission && <span className="inv-pill">{a.transmission}</span>}
                            {a?.drivetrain && <span className="inv-pill">{a.drivetrain}</span>}
                            {stock && <span className="inv-pill">#{stock}</span>}
                            {a?.fuel_type && <span className="inv-pill">{a.fuel_type}</span>}
                          </div>
                          <p className="inv-mileage">
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="M12 12l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>
                            {formatMileage(v)}
                          </p>
                          {showBadges && (
                            <div className="inv-badges">
                              {a?.carfax_url && (
                                <a
                                  href={a.carfax_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inv-badge-carfax"
                                  aria-label="View CARFAX report"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <img src="/assets/CARFAX.jpg" alt="View CARFAX report" />
                                </a>
                              )}
                              {(badges?.certified || a?.certified) && <span className="inv-badge-claim inv-badge-gold">Certified</span>}
                              {(badges?.asIs || a?.as_is) && <span className="inv-badge-claim inv-badge-gray">As-Is</span>}
                              {badges?.noAccidents && <span className="inv-badge-claim inv-badge-blue">No Reported Accidents™</span>}
                              {badges?.oneOwner && <span className="inv-badge-claim inv-badge-green">One Owner™</span>}
                              {badges?.highlights.map((t) => <span key={t} className="inv-badge-claim inv-badge-green">{t}</span>)}
                              {badges?.alerts.map((t) => <span key={t} className="inv-badge-claim inv-badge-amber">{t}</span>)}
                            </div>
                          )}
                          <div className="inv-card-footer">
                            <p className="inv-dealer">
                              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                              Kennedy Auto Sales, Scarborough
                            </p>
                            <div className="inv-price-area">
                              {deal ? (
                                <>
                                  <span className="inv-price-caption">{deal.label || 'Special Price'}</span>
                                  <span className="inv-price-tag">{formatMoney(deal.dealPrice)}</span>
                                  {v.price ? <span className="inv-price-was">was {formatMoney(v.price)}</span> : null}
                                  {deal.savings > 0 && <span className="inv-price-save">Save {formatMoney(deal.savings)}</span>}
                                </>
                              ) : (
                                <>
                                  <span className="inv-price-caption">Cash Price</span>
                                  <span className="inv-price-tag">{formatPrice(v)}</span>
                                  {v.price_visible && v.price ? <span className="inv-price-note">+ tax &amp; licensing</span> : null}
                                </>
                              )}
                            </div>
                          </div>
                          <div className="inv-btn-row">
                            <button
                              className={`inv-btn-secondary ${selected ? 'active' : ''} ${disabled ? 'disabled' : ''}`}
                              onClick={() => handleCompare(v)}
                              disabled={disabled}
                            >
                              {selected ? '✓ Comparing' : disabled ? 'Max 4' : 'Compare'}
                            </button>
                            <Link href={`/inventory/${v.slug}`} className="inv-cta">View Details →</Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {!loading && filtered.length > 0 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              )}
            </div>
          </div>
        )}
      </section>

      {mounted && compareList.length > 0 && (
        <div className="compare-bar compare-bar--raised">
          <div className="compare-bar-info">
            <span className="compare-bar-count">{compareList.length}</span>
            <span className="compare-bar-label">vehicle{compareList.length > 1 ? 's' : ''} selected</span>
          </div>
          <div className="compare-bar-thumbs">
            {compareList.map((v) => (
              <div key={v.id} className="compare-bar-thumb" title={v.title}>
                <img src={v.thumbnail || v.images?.[0]?.url || ''} alt={v.title} loading="lazy" decoding="async" />
                <button className="compare-bar-remove" onClick={() => removeFromCompare(v.id)}>×</button>
              </div>
            ))}
          </div>
          <div className="compare-bar-actions">
            <button className="compare-bar-clear" onClick={() => compareList.forEach((v) => removeFromCompare(v.id))}>Clear</button>
            <Link href="/compare" className="compare-bar-go">Compare →</Link>
          </div>
        </div>
      )}

      <div className="action-bar-spacer" />
      <nav className="action-bar" aria-label="Quick actions">
        <a href="tel:+14167278067" className="action-bar-item">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
          <span>Call Us</span>
        </a>
        <Link href="/#trade-in-estimator" className="action-bar-item">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/></svg>
          <span>Trade-In</span>
        </Link>
        <Link href="/contact" className="action-bar-item">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
          <span>Test Drive</span>
        </Link>
        <Link href="/#finance-calculator" className="action-bar-item">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>
          <span>Finance</span>
        </Link>
      </nav>

      <Footer />
    </>
  );
}
