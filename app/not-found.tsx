import Link from 'next/link';
import type { Metadata } from 'next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export const metadata: Metadata = {
  title: 'Page Not Found',
  robots: { index: false },
};

export default function NotFound() {
  return (
    <>
      <Navbar />
      <section className="subpage-section">
        <div className="subpage-header">
          <span className="section-eyebrow">404</span>
          <h1 className="subpage-title">Page Not Found</h1>
          <p className="subpage-subtitle">The page you&apos;re looking for doesn&apos;t exist or the vehicle has been sold.</p>
        </div>
        <div style={{ textAlign: 'center', display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/inventory" className="cta-main-btn">Browse Inventory →</Link>
          <Link href="/" className="cta-main-btn">Back to Home →</Link>
        </div>
      </section>
      <Footer />
    </>
  );
}
