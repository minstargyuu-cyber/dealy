import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import { notFound } from 'next/navigation';
import { getItem } from '@/lib/quiz';
import { getTerm, TERMS } from '@/lib/terms/list';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return TERMS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const term = getTerm(slug);
  if (!term) return {};
  return {
    title: term.title,
    description: term.description,
    alternates: { canonical: `/term/${slug}` },
  };
}

/** **굵게** 를 <strong> 으로. 글에서 한 군데씩 강조하는 데만 쓴다 */
function withBold(text: string) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 === 1 ? <strong key={i}>{part}</strong> : part,
  );
}

export default async function TermPage({ params }: Props) {
  const { slug } = await params;
  const term = getTerm(slug);
  if (!term) notFound();

  const items = term.related.map(getItem).filter((i) => i !== undefined);
  const seeAlso = (term.seeAlso ?? []).map(getTerm).filter((t) => t !== undefined);

  return (
    <article className="prose">
      <Breadcrumb
        items={[
          { name: '홈', href: '/' },
          { name: '용어 사전', href: '/term' },
          { name: term.word, href: `/term/${slug}` },
        ]}
      />
      <p className="eyebrow">용어 사전</p>
      <h1 className="title">{term.title}</h1>

      <p className="lead">{term.short}</p>

      {term.body.map((p) => (
        <p key={p}>{withBold(p)}</p>
      ))}

      {term.myth ? (
        <>
          <h2>{term.myth.heading}</h2>
          {term.myth.body.map((p) => (
            <p key={p}>{withBold(p)}</p>
          ))}
        </>
      ) : null}

      {items.length > 0 ? (
        <>
          <h2>고르실 때는</h2>
          <p>
            이 말을 어떻게 보는지 아셨다면, 실제로 고르는 일이 남았어요. 질문 몇 가지에 답하시면
            조건에 맞는 것을 추려 드립니다.
          </p>
          <div className="actions">
            {items.map((item) => (
              <Link key={item.slug} href={`/guide/${item.slug}`} className="btn">
                {item.name} 고르는 법
              </Link>
            ))}
          </div>
        </>
      ) : null}

      {seeAlso.length > 0 ? (
        <>
          <h2>함께 보면 좋은 말</h2>
          <ul>
            {seeAlso.map((t) => (
              <li key={t.slug}>
                <Link href={`/term/${t.slug}`}>{t.word}</Link> — {t.summary}
              </li>
            ))}
          </ul>
        </>
      ) : null}

      {term.sources && term.sources.length > 0 ? (
        <>
          <h2>이 글이 근거로 삼은 것</h2>
          <ul className="fineprint">
            {term.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="nofollow noopener">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <p className="fineprint">
        기준과 표시 규정은 바뀔 수 있어요. 건강기능식품과 기능성화장품은 포장에 적힌 표시와 문구를
        직접 확인해 주세요.
      </p>
    </article>
  );
}
