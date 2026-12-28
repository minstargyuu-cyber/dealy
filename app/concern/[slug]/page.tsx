import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BlogArticle from '@/components/blog/BlogArticle';
import { BLOG_POSTS, getPost } from '@/lib/blog/posts';
import { resolvePost } from '@/lib/blog/resolve';

// 상품은 저장본에서 읽으므로 10분마다 새로 그린다
// 저장본이 빌드에 묶이므로 다시 구울 일이 없다. 값이 바뀌면 GitHub Actions 가 커밋하고
// 그 커밋이 사이트를 다시 짓는다. 그래서 ISR(revalidate) 대신 통째로 정적이다.

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/concern/${post.slug}` },
    openGraph: { title: post.title, description: post.description, type: 'article' },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const resolved = await resolvePost(post);
  const related = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 4);
  return <BlogArticle post={post} resolved={resolved} related={related} />;
}
