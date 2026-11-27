import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORIES, getItemsByCategory, isCategory } from '@/lib/quiz';

type Props = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return Object.keys(CATEGORIES).map((category) => ({ category }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  if (!isCategory(category)) return {};
  return {
    title: `${CATEGORIES[category].name} 추천`,
    description: CATEGORIES[category].description,
    alternates: { canonical: `/${category}` },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  if (!isCategory(category)) notFound();
  const items = getItemsByCategory(category);

  return (
    <>
      <Link href="/" className="back">
        ← 처음으로
      </Link>
      <p className="eyebrow">{CATEGORIES[category].name}</p>
      <h1 className="title">어떤 제품을 찾고 계세요?</h1>
      <p className="lead">{CATEGORIES[category].description}</p>

      <ul className="rows">
        {items.map((it, i) => (
          <li className="row" key={it.slug}>
            <Link href={`/quiz/${it.slug}`}>
              <span className="row-num">{String(i + 1).padStart(2, '0')}</span>
              <span className="row-name">
                {it.name}
                <span className="row-desc">{it.tagline}</span>
              </span>
              <span className="row-arrow" aria-hidden>
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
