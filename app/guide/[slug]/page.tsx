import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import { notFound } from 'next/navigation';
import { ALL_ITEMS, CATEGORIES, getItem } from '@/lib/quiz';
import { termsForItem } from '@/lib/terms/list';
import { versusForItem } from '@/lib/versus/list';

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
  const terms = termsForItem(slug);
  const comparisons = versusForItem(slug);

  return (
    <article>
      <Breadcrumb
        items={[
          { name: '홈', href: '/' },
          { name: CATEGORIES[item.category].name, href: `/${item.category}` },
          { name: `${item.name} 고르는 법`, href: `/guide/${slug}` },
        ]}
      />
      <p className="eyebrow">{item.name} 고르는 법</p>
      <h1 className="title">{item.guide.title}</h1>
      <div className="prose">
        {item.guide.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      {terms.length > 0 ? (
        <div className="prose">
          <h2>설명에 나오는 말이 낯설다면</h2>
          <ul>
            {terms.map((t) => (
              <li key={t.slug}>
                <Link href={`/term/${t.slug}`}>{t.word}</Link> — {t.summary}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {comparisons.length > 0 ? (
        <div className="prose">
          <h2>비슷한 것과 견주어 보셨다면</h2>
          <ul>
            {comparisons.map((v) => (
              <li key={v.slug}>
                <Link href={`/vs/${v.slug}`}>{v.pair}</Link> — {v.summary}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <Link href={`/quiz/${item.slug}`} className="cta" style={{ marginTop: 36 }}>
        나에게 맞는 {item.name} 찾기
      </Link>
    </article>
  );
}
