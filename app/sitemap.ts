import type { MetadataRoute } from 'next';
import { getCanonicalUrl } from '../lib/site';
import { getInventoryItems, getBlogs } from '../lib/data.server';
import { getSoldVehicles } from '../lib/sold';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: getCanonicalUrl('/'), changeFrequency: 'weekly', priority: 1 },
    { url: getCanonicalUrl('/inventory'), changeFrequency: 'daily', priority: 0.9 },
    { url: getCanonicalUrl('/blogs'), changeFrequency: 'weekly', priority: 0.6 },
    { url: getCanonicalUrl('/about'), changeFrequency: 'monthly', priority: 0.5 },
    { url: getCanonicalUrl('/contact'), changeFrequency: 'monthly', priority: 0.7 },
  ];

  const vehicles: MetadataRoute.Sitemap = await getInventoryItems()
    .then((items) =>
      items.map((v) => ({
        url: getCanonicalUrl(`/inventory/${v.slug}`),
        lastModified: v.updated_at ? new Date(v.updated_at) : undefined,
        changeFrequency: 'daily' as const,
        priority: 0.8,
      }))
    )
    .catch(() => []);

  const blogs: MetadataRoute.Sitemap = await getBlogs(100)
    .then(({ blogs }) =>
      blogs.map((b) => ({
        url: getCanonicalUrl(`/blogs/${b.slug}`),
        lastModified: b.updated_at || b.published_at ? new Date(b.updated_at || b.published_at!) : undefined,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      }))
    )
    .catch(() => []);

  const sold: MetadataRoute.Sitemap = getSoldVehicles().map((v) => ({
    url: getCanonicalUrl(`/sold/${v.slug}`),
    changeFrequency: 'yearly' as const,
    priority: 0.4,
  }));

  return [...staticRoutes, ...vehicles, ...blogs, ...sold];
}
