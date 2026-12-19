import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Compare Vehicles',
  description: 'Compare vehicles side-by-side from the Kennedy Auto Sales inventory in Scarborough, ON.',
  robots: { index: false, follow: true },
};

export default function CompareLayout({ children }: { children: ReactNode }) {
  return children;
}
