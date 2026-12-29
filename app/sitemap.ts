import type { MetadataRoute } from 'next';
import { BLOG_POSTS } from '@/lib/blog/posts';
import { ALL_ITEMS, CATEGORIES } from '@/lib/quiz';
import { SITE_URL } from '@/lib/site';
import { TERMS } from '@/lib/terms/list';
import { VERSUS } from '@/lib/versus/list';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '',
    ...Object.keys(CATEGORIES).map((c) => `/${c}`),
    '/ai',
    '/grocery',
    '/concern',
    '/deals',
    '/about',
    '/privacy',
    '/term',
    ...TERMS.map((t) => `/term/${t.slug}`),
    '/vs',
    ...VERSUS.map((v) => `/vs/${v.slug}`),
    ...BLOG_POSTS.map((p) => `/concern/${p.slug}`),
    '/game/beauty',
    // /shop/<상품> 91개는 뺐다. 우리가 쓴 글이 없는 상품 목록이라 색인시키면 감점이고,
    // 페이지 자체에도 noindex 를 걸었다. 놀이에서 눌러 들어가는 화면으로만 남긴다.
    ...ALL_ITEMS.flatMap((i) => [`/quiz/${i.slug}`, `/guide/${i.slug}`]),
  ];
  return paths.map((p) => ({ url: SITE_URL + p, changeFrequency: 'weekly' as const }));
}
