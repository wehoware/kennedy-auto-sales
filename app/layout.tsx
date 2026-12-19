import './globals.css';
import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import type { ReactNode } from 'react';
import { SITE_URL } from '../lib/site';
import JsonLd from '../components/JsonLd';
import ChristmasSnow from '../components/ChristmasSnow';
import OfferPopup from '../components/OfferPopup';
import { autoDealerSchema } from '../lib/seo-schema';

const defaultOgImage = '/assets/2016%20bmw%20330i%20Xdrive/2016%20bmw%20330i%20Xdrive%201.jpeg';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Kennedy Auto Sales | Quality Used Cars in Scarborough, Ontario',
    template: '%s | Kennedy Auto Sales',
  },
  description: 'Quality pre-owned vehicles in Scarborough, ON. Browse live inventory with CARFAX history reports, estimate payments, value your trade-in, and book a test drive at 1425 Kennedy Rd.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_CA',
    siteName: 'Kennedy Auto Sales',
    title: 'Kennedy Auto Sales | Quality Used Cars in Scarborough, Ontario',
    description: 'Quality pre-owned vehicles in Scarborough, ON. CARFAX reports, financing estimates, trade-in valuation. Visit us at 1425 Kennedy Rd.',
    images: [{ url: defaultOgImage, width: 1200, height: 630, alt: 'Kennedy Auto Sales, used car dealership in Scarborough' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kennedy Auto Sales | Quality Used Cars in Scarborough, Ontario',
    description: 'Quality pre-owned vehicles in Scarborough, ON. CARFAX reports, financing estimates, trade-in valuation. Visit us at 1425 Kennedy Rd.',
    images: [defaultOgImage],
  },
};

export const viewport: Viewport = {
  themeColor: '#0a0a0a',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="dns-prefetch" href="https://wehoware-saas-storage.s3.ca-central-1.amazonaws.com" />
        <link rel="dns-prefetch" href="https://www.gstatic.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Bebas+Neue&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <JsonLd schema={autoDealerSchema()} />
        {/* Meta Pixel Code */}
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '1003058359283380');
fbq('track', 'PageView');`}
        </Script>
        <noscript>
          <img height="1" width="1" style={{ display: 'none' }} src="https://www.facebook.com/tr?id=1003058359283380&ev=PageView&noscript=1" alt="" />
        </noscript>
        {/* End Meta Pixel Code */}
        <ChristmasSnow />
        <OfferPopup />
        {children}
      </body>
    </html>
  );
}
