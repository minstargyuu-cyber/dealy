import type { MetadataRoute } from 'next';
import { BEAUTY_PRODUCTS } from '@/lib/guess/beauty';
import { BLOG_POSTS } from '@/lib/blog/posts';
import { ALL_ITEMS, CATEGORIES } from '@/lib/quiz';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '',
    ...Object.keys(CATEGORIES).map((c) => `/${c}`),
    '/ai',
    '/grocery',
    '/concern',
    '/deals',
    ...BLOG_POSTS.map((p) => `/concern/${p.slug}`),
    '/game/beauty',
    ...BEAUTY_PRODUCTS.map((p) => `/shop/${p.id}`),
    ...ALL_ITEMS.flatMap((i) => [`/quiz/${i.slug}`, `/guide/${i.slug}`]),
  ];
  return paths.map((p) => ({ url: SITE_URL + p, changeFrequency: 'weekly' as const }));
}
