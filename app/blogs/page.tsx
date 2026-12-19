import type { Metadata } from 'next';
import { getBlogs } from '../../lib/data.server';
import JsonLd from '../../components/JsonLd';
import BlogsClient from './blogs-client';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Auto Blog | Insights & Guides',
  description: 'Expert tips, reviews, and dealership news from Kennedy Auto Sales in Scarborough to help you make informed car-buying decisions.',
  alternates: { canonical: '/blogs' },
  openGraph: {
    title: 'Auto Blog | Insights & Guides | Kennedy Auto Sales',
    description: 'Expert tips, reviews, and dealership news from Kennedy Auto Sales in Scarborough to help you make informed car-buying decisions.',
  },
};

export default async function BlogsPage() {
  try {
    const { blogs, schema } = await getBlogs(100);
    return (
      <>
        <JsonLd schema={schema?.item_list} />
        <JsonLd schema={schema?.collection_page} />
        <BlogsClient initialBlogs={blogs} />
      </>
    );
  } catch {
    return <BlogsClient initialBlogs={[]} initialError="Failed to load blogs" />;
  }
}
