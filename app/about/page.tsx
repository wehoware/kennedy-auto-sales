import type { Metadata } from 'next';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export const metadata: Metadata = {
  title: 'About',
  description: 'Learn about Kennedy Auto Sales, your trusted car dealership in Scarborough, Ontario serving the GTA since 2015.',
  alternates: {
    canonical: '/about',
  },
};

interface Stat {
  num: string;
  label: string;
}

interface Value {
  title: string;
  desc: string;
}

const stats: Stat[] = [
  { num: '18', label: 'Vehicles in Stock' },
  { num: '6', label: 'CARFAX Reports Included' },
  { num: '10', label: 'Brands on the Lot' },
  { num: '1', label: 'Scarborough Location' },
];

const values: Value[] = [
  { title: 'Transparency', desc: 'No hidden fees, no surprise charges. What you see is what you pay, always.' },
  { title: 'Quality', desc: 'CARFAX vehicle-history reports are included on our listings, so you know exactly what you\'re buying before you visit.' },
  { title: 'Community', desc: 'Proudly serving Scarborough and the GTA since 2015. We\'re your neighbours, not just a dealership.' },
  { title: 'Convenience', desc: 'From online payment estimates to trade-in valuations, we make car buying fit your schedule, not the other way around.' },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />

      <section className="subpage-section">
        <div className="subpage-header">
          <span className="section-eyebrow">OUR STORY</span>
          <h1 className="subpage-title">About Kennedy Auto</h1>
          <p className="subpage-subtitle">A family-owned dealership built on trust, quality, and community, serving Scarborough and the GTA since 2015.</p>
        </div>

        <div className="about-story glass-card">
          <p>
            Kennedy Auto Sales started with a simple idea: car buying shouldn&apos;t be stressful. We&apos;re a single-lot dealership at Kennedy &amp; Ellesmere in Scarborough, focused on a curated selection of quality pre-owned vehicles for GTA drivers.
          </p>
          <p>
            We believe in transparency, quality, and treating every customer like family. That&apos;s why CARFAX vehicle-history reports are included on our listings, and why we offer delivery options across the Greater Toronto Area. Whether you&apos;re buying your first car or your tenth, we&apos;re here to make it easy.
          </p>
        </div>

        <div className="about-stats">
          {stats.map((s, i) => (
            <div key={i} className="about-stat glass-card">
              <span className="about-stat-num">{s.num}</span>
              <span className="about-stat-label">{s.label}</span>
            </div>
          ))}
        </div>

        <div className="about-section-title">
          <h2>Our Values</h2>
        </div>
        <div className="values-grid">
          {values.map((v, i) => (
            <div key={i} className="value-card glass-card">
              <h3>{v.title}</h3>
              <p>{v.desc}</p>
            </div>
          ))}
        </div>

        <div className="about-section-title">
          <h2>Meet the Team</h2>
        </div>
        <div className="about-story glass-card">
          <p>
            Our team is on-site Monday to Saturday, 9AM-8PM, and Sunday 11AM-6PM. Stop by for a chat, no appointment needed, or call us at <a href="tel:+14167278067">(416) 727-8067</a>.
          </p>
        </div>

        <div className="about-cta">
          <h2>Visit Our Showroom</h2>
          <p>1425 Kennedy Rd, Kennedy &amp; Ellesmere</p>
          <p>Mon-Sat 9AM-8PM · Sun 11AM-6PM</p>
          <a href="/" className="cta-main-btn">Back to Home →</a>
        </div>
      </section>

      <Footer />
    </>
  );
}
