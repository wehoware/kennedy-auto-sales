import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getBlogBySlug, getBlogs } from '../../../lib/data.server';
import { breadcrumbSchema } from '../../../lib/seo-schema';
import JsonLd from '../../../components/JsonLd';
import BlogDetailClient from './blog-detail-client';

export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const data = await getBlogBySlug(id);
    if (!data) return { title: 'Post Not Found' };
    const { blog } = data;
    const ogImage = blog.open_graph_image || blog.thumbnail;

    return {
      title: blog.meta_title ? { absolute: blog.meta_title } : blog.title,
      description: blog.meta_description || blog.excerpt || undefined,
      keywords: blog.meta_keywords || undefined,
      alternates: { canonical: blog.canonical_url || `/blogs/${blog.slug}` },
      robots: blog.robots_meta || undefined,
      openGraph: {
        title: blog.open_graph_title || blog.title,
        description: blog.open_graph_description || blog.excerpt || undefined,
        type: 'article',
        publishedTime: blog.published_at || undefined,
        modifiedTime: blog.updated_at || undefined,
        images: ogImage ? [{ url: ogImage }] : undefined,
      },
      twitter: {
        card: 'summary_large_image',
        title: blog.twitter_title || blog.title,
        description: blog.twitter_description || blog.excerpt || undefined,
        images: blog.twitter_image || ogImage ? [blog.twitter_image || ogImage!] : undefined,
      },
    };
  } catch {
    return { title: 'Blog' };
  }
}

export default async function BlogDetailPage({ params }: Props) {
  const { id } = await params;
  const data = await getBlogBySlug(id);
  if (!data) notFound();

  const { blogs } = await getBlogs(100).catch(() => ({ blogs: [], schema: null }));
  const otherBlogs = blogs.filter((b) => b.slug !== id).slice(0, 3);

  return (
    <>
      <JsonLd schema={data.blog_schema} />
      <JsonLd
        schema={
          data.breadcrumb_schema ??
          breadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Blog', url: '/blogs' },
            { name: data.blog.title, url: `/blogs/${data.blog.slug}` },
          ])
        }
      />
      <JsonLd schema={data.blog.faq_schema} />
      <BlogDetailClient blog={data.blog} otherBlogs={otherBlogs} />
    </>
  );
}
