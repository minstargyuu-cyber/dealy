import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ALL_ITEMS, CATEGORIES, getItem } from '@/lib/quiz';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return ALL_ITEMS.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = getItem(slug);
  if (!item) return {};
  return {
    title: item.guide.title,
    description: item.guide.body[0],
    alternates: { canonical: `/guide/${slug}` },
  };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const item = getItem(slug);
  if (!item) notFound();

  return (
    <article>
      <Link href={`/${item.category}`} className="back">
        ← {CATEGORIES[item.category].name}
      </Link>
      <p className="eyebrow">{item.name} 고르는 법</p>
      <h1 className="title">{item.guide.title}</h1>
      <div className="prose">
        {item.guide.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <Link href={`/quiz/${item.slug}`} className="cta" style={{ marginTop: 36 }}>
        나에게 맞는 {item.name} 찾기
      </Link>
    </article>
  );
}
