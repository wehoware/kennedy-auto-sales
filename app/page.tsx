import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CarSceneLazy from '../components/CarSceneLazy';
import HomeInventory from '../components/HomeInventory';
import HomeBlogs from '../components/HomeBlogs';
import BrandShowcase from '../components/BrandShowcase';
import FinanceCalculator from '../components/FinanceCalculator';
import BuyingJourneyTimeline from '../components/BuyingJourneyTimeline';
import TradeInEstimator from '../components/TradeInEstimator';
import HeroPricing from '../components/HeroPricing';
import EventCard from '../components/EventCard';
import MobileDragToggle from '../components/MobileDragToggle';
import OfferSection from '../components/OfferSection';
import HolidayDeals from '../components/HolidayDeals';
import RecentlySold from '../components/RecentlySold';
import { getInventoryItems } from '../lib/data.server';

export default async function Home() {
  const feedSold = await getInventoryItems()
    .then((items) =>
      items
        .filter((v) => /sold/i.test(v.status || ''))
        .map((v) => ({ title: v.title, price: v.price, image: v.thumbnail, href: `/inventory/${v.slug}` }))
    )
    .catch(() => []);

  return (
    <>
      <div className="noise-overlay" />

      {/* Global liquid-glass SVG distortion filter */}
      <svg style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }} aria-hidden="true">
        <defs>
          <filter id="lg-distort" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.004 0.008" numOctaves={1} result="turbulence" />
            <feDisplacementMap in="SourceGraphic" in2="turbulence" scale="35" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      <Navbar />

      {/* HERO SECTION */}
      <section className="section hero-section" id="hero-section">
        <CarSceneLazy />

        {/* Event card */}
        <EventCard />

        {/* Hero text */}
        <div className="hero-text" id="hero-text">
          <span className="hero-eyebrow">EXPLORE HOME</span>
          <h1 className="hero-headline">
            <span className="hl-line">FIND YOUR</span>
            <span className="hl-line">DREAM</span>
            <span className="hl-line">MACHINE</span>
          </h1>
          <p className="hero-brand">Kennedy Auto Sales</p>
          <HeroPricing />
        </div>

        <div className="scroll-indicator">
          <div className="scroll-line" />
          <span>scroll</span>
        </div>
        <div className="drag-hint">↔ drag to rotate</div>

        {/* Mobile rotate toggle, placed above heading */}
        <MobileDragToggle />
      </section>

      {/* SECTION 2: STATS */}
      <section className="section stats-section" id="stats-section">
        <div className="stats-bg-text">STAT</div>
        <div className="stats-left">
          <span className="section-eyebrow">By The Numbers</span>
          <h2 className="section-headline">THE ROAD<br />AWAITS.</h2>
          <p className="section-body">From sedans to SUVs, Kennedy Auto Sales connects drivers in Scarborough and the GTA with a curated selection of quality pre-owned vehicles.</p>
          <div className="stats-grid">
            <div className="stat-card glass-card">
              <span className="stat-num">18</span>
              <span className="stat-label">Vehicles in Stock</span>
              <span className="stat-delta up">↑ Live inventory feed</span>
            </div>
            <div className="stat-card glass-card">
              <span className="stat-num">6</span>
              <span className="stat-label">CARFAX Reports</span>
              <span className="stat-delta neutral">→ Included on select listings</span>
            </div>
            <div className="stat-card glass-card">
              <span className="stat-num">10</span>
              <span className="stat-label">Brands on the Lot</span>
              <span className="stat-delta neutral">→ All makes &amp; models</span>
            </div>
            <div className="stat-card glass-card">
              <span className="stat-num">1</span>
              <span className="stat-label">Scarborough Location</span>
              <span className="stat-delta neutral">→ 1425 Kennedy Rd</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: HOW IT WORKS */}
      <section className="section how-section" id="how-section">
        <div className="how-bg-text">DRIVE</div>
        <div className="how-car-zone" id="how-car-zone" />
        <div className="how-content">
          <span className="section-eyebrow">HOW IT WORKS</span>
          <h2 className="section-headline">THREE STEPS<br />TO YOUR CAR</h2>
          <div className="steps-list">
            <div className="step-item glass-card" id="step-1">
              <div className="step-number">01</div>
              <div className="step-info">
                <h3 className="step-title">Browse Home</h3>
                <p className="step-desc">Browse our live inventory of quality pre-owned vehicles. Filter by make, body type, price range, or fuel type.</p>
              </div>
              <div className="step-arrow">→</div>
            </div>
            <div className="step-item glass-card" id="step-2">
              <div className="step-number">02</div>
              <div className="step-info">
                <h3 className="step-title">Finance &amp; Trade-In</h3>
                <p className="step-desc">Estimate your payment in seconds. Value your trade-in instantly and customize your down payment, term, and monthly budget.</p>
              </div>
              <div className="step-arrow">→</div>
            </div>
            <div className="step-item glass-card" id="step-3">
              <div className="step-number">03</div>
              <div className="step-info">
                <h3 className="step-title">Drive It Home</h3>
                <p className="step-desc">Schedule a test drive and ask about delivery options. Finalize paperwork at our Scarborough showroom.</p>
              </div>
              <div className="step-arrow">→</div>
            </div>
          </div>
          <div className="cta-row">
            <a href="/inventory" className="cta-main-btn">Shop Home →</a>
            <a href="https://maps.google.com/?q=Kennedy+Auto+Sales,+1425+Kennedy+Rd,+Scarborough,+ON" target="_blank" rel="noopener noreferrer" className="ph-embed glass-pill">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DA552F" strokeWidth="2" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
              </svg>
              <div className="ph-embed-text">
                <span className="ph-embed-label">Read our reviews</span>
                <span className="ph-embed-name">on Google</span>
              </div>
              <span className="ph-embed-score">↗</span>
            </a>
          </div>
        </div>
      </section>

      <BrandShowcase />
      <OfferSection />
      <HolidayDeals />
      <HomeInventory />
      <RecentlySold feedSold={feedSold} />
      <FinanceCalculator />
      <HomeBlogs />
      <TradeInEstimator />
      <BuyingJourneyTimeline />

      <section className="reviews-section" id="reviews-section">
        <div className="reviews-header">
          <span className="section-eyebrow">CUSTOMER REVIEWS</span>
          <h2 className="reviews-heading">What Our Customers Say</h2>
          <div className="reviews-rating-summary">
            <span className="reviews-rating-text">Real feedback from real customers, see our latest reviews on Google.</span>
          </div>
        </div>
        <div className="reviews-grid">
          <a href="https://maps.google.com/?q=Kennedy+Auto+Sales,+1425+Kennedy+Rd,+Scarborough,+ON" target="_blank" rel="noopener noreferrer" className="review-cta glass-card">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
            <span className="review-cta-title">Read our Google Reviews ↗</span>
            <span className="review-cta-sub">Or leave one after your visit. Every review helps a local business.</span>
          </a>
        </div>
      </section>

      <section className="map-section" id="map-section">
        <div className="map-embed">
          <iframe
            src="https://www.google.com/maps?q=1425+Kennedy+Rd,+Scarborough,+ON&output=embed"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Kennedy Auto Sales Location"
          />
        </div>
        <div className="map-content">
          <span className="section-eyebrow">VISIT US</span>
          <h2 className="map-heading">Find Our Showroom</h2>
          <div className="map-info-card glass-card">
            <div className="map-info-row">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="map-info-icon">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />
              </svg>
              <div>
                <span className="map-info-label">Address</span>
                <span className="map-info-value">1425 Kennedy Rd<br />Kennedy &amp; Ellesmere, Scarborough, ON</span>
              </div>
            </div>
            <div className="map-info-row">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="map-info-icon">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" />
              </svg>
              <div>
                <span className="map-info-label">Phone</span>
                <a href="tel:+14167278067" className="map-info-value map-info-link">+1 (416) 727-8067</a>
              </div>
            </div>
            <div className="map-info-row">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="map-info-icon">
                <rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
              <div>
                <span className="map-info-label">Email</span>
                <a href="mailto:kennedyautosales1425@gmail.com" className="map-info-value map-info-link">kennedyautosales1425@gmail.com</a>
              </div>
            </div>
          </div>
          <div className="map-hours-card glass-card">
            <div className="map-hours-header">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="map-info-icon">
                <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
              </svg>
              <span className="map-hours-title">Business Hours</span>
              <span className="map-hours-status">Open Now</span>
            </div>
            <div className="map-hours-list">
              <div className="map-hours-row"><span>Mon - Fri</span><span>9:00 AM - 7:00 PM</span></div>
              <div className="map-hours-row"><span>Saturday</span><span>9:00 AM - 5:00 PM</span></div>
              <div className="map-hours-row closed"><span>Sunday</span><span>Closed</span></div>
            </div>
          </div>
          <a href="https://maps.google.com/?q=1425+Kennedy+Rd,+Scarborough,+ON" target="_blank" rel="noopener noreferrer" className="cta-main-btn map-directions-btn">Get Directions →</a>
        </div>
      </section>

      <Footer />
    </>
  );
}
