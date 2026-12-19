import type { Metadata } from 'next';
import { getInventoryItems } from '../../lib/data.server';
import InventoryClient from './inventory-client';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Used Car Inventory',
  description: 'Browse quality pre-owned vehicles at Kennedy Auto Sales in Scarborough, ON. Filter by make, body type, price, and fuel. CARFAX history reports included on select listings.',
  alternates: { canonical: '/inventory' },
  openGraph: {
    title: 'Used Car Inventory | Kennedy Auto Sales',
    description: 'Browse quality pre-owned vehicles at Kennedy Auto Sales in Scarborough, ON. Filter by make, body type, price, and fuel. CARFAX history reports included on select listings.',
  },
};

export default async function InventoryPage() {
  try {
    const vehicles = await getInventoryItems();
    return <InventoryClient initialVehicles={vehicles} />;
  } catch {
    return <InventoryClient initialVehicles={[]} initialError="Failed to load inventory" />;
  }
}
