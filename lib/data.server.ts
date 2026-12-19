import { fetchInventoryCsv } from "./sftp-client";
import { csvToInventoryItems, csvToInventoryDetailResponse } from "./csv-mapper";
import type { InventoryItem, InventoryDetailItem, BlogItem, BlogDetailItem, BlogListSchema } from "./api";

const API_BASE = process.env.SAAS_API_BASE || "https://www.app.wehoware.ca";
const CLIENT_ID = process.env.SAAS_CLIENT_ID || "035053d7-da03-4a53-ae55-1797306cd7ad";

export async function getInventoryItems(): Promise<InventoryItem[]> {
  const csvText = await fetchInventoryCsv();
  const items = csvToInventoryItems(csvText).filter((v) => v.type === "vehicle");
  items.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  return items;
}

export async function getVehicleBySlug(
  slug: string
): Promise<{ item: InventoryDetailItem; product_schema: object | null } | null> {
  const csvText = await fetchInventoryCsv();
  return csvToInventoryDetailResponse(csvText, slug);
}

export async function getBlogs(limit = 100): Promise<{ blogs: BlogItem[]; schema: BlogListSchema | null }> {
  const sp = new URLSearchParams({ clientId: CLIENT_ID, limit: String(limit), sortBy: "published_at", sortOrder: "desc" });
  const res = await fetch(`${API_BASE}/api/public/blogs?${sp.toString()}`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error(`Blogs API error: ${res.status}`);
  const data = await res.json();
  const blogs: BlogItem[] = Array.isArray(data) ? data : (data.blogs ?? data.data ?? []);
  blogs.sort(
    (a, b) =>
      new Date(b.published_at || b.created_at || 0).getTime() -
      new Date(a.published_at || a.created_at || 0).getTime()
  );
  return { blogs, schema: data.schema ?? null };
}

export async function getBlogBySlug(
  slug: string
): Promise<{ blog: BlogDetailItem; blog_schema: object | null; breadcrumb_schema: object | null } | null> {
  const res = await fetch(`${API_BASE}/api/public/blogs/${slug}?clientId=${CLIENT_ID}`, {
    next: { revalidate: 60 },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Blog API error: ${res.status}`);
  const data = await res.json();
  const blog = data.blog ?? data.data ?? data;
  if (!blog?.slug) return null;
  return {
    blog,
    blog_schema: data.blog_schema ?? blog.blog_schema ?? null,
    breadcrumb_schema: data.breadcrumb_schema ?? blog.breadcrumb_schema ?? null,
  };
}
