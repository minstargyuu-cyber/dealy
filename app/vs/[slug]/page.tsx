import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import { notFound } from 'next/navigation';
import { getItem } from '@/lib/quiz';
import { getTerm } from '@/lib/terms/list';
import { getVersus, VERSUS } from '@/lib/versus/list';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return VERSUS.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const vs = getVersus(slug);
  if (!vs) return {};
  return {
    title: vs.title,
    description: vs.description,
    alternates: { canonical: `/vs/${slug}` },
  };
}

/** **굵게** 를 <strong> 으로 */
function withBold(text: string) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 === 1 ? <strong key={i}>{part}</strong> : part,
  );
}

export default async function VersusPage({ params }: Props) {
  const { slug } = await params;
  const vs = getVersus(slug);
  if (!vs) notFound();

  // 같은 품목을 가리키는 쪽이 둘일 수 있다 (가습기처럼 한 품목 안의 방식 비교)
  const itemSlugs = [...new Set(vs.sides.map((s) => s.item))];
  const items = itemSlugs.map(getItem).filter((i) => i !== undefined);
  const terms = (vs.terms ?? []).map(getTerm).filter((t) => t !== undefined);

  return (
    <article>
      <Breadcrumb
        items={[
          { name: '홈', href: '/' },
          { name: '뭐가 다른가요', href: '/vs' },
          { name: vs.pair, href: `/vs/${slug}` },
        ]}
      />
      <p className="eyebrow">비교</p>
      <h1 className="title">{vs.title}</h1>

      <div className="prose">
        <p className="lead">{vs.verdict}</p>

        {vs.body.map((p) => (
          <p key={p}>{withBold(p)}</p>
        ))}
      </div>

      {vs.table && vs.table.length > 0 ? (
        <div className="prose">
          <h2>한눈에 견주면</h2>
          <div className="vs-table-wrap">
            <table className="vs-table">
              <thead>
                <tr>
                  <th scope="col">
                    <span className="sr-only">견주는 기준</span>
                  </th>
                  {vs.sides.map((s) => (
                    <th key={s.name} scope="col">
                      {s.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {vs.table.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    {row.cells.map((c, i) => (
                      <td key={`${row.label}-${i}`}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      <div className="prose">
        <h2>어느 쪽이 나에게 맞을까</h2>
      </div>
      <div className="vs-sides">
        {vs.sides.map((side) => (
          <section className="vs-side" key={side.name}>
            <h3>{side.name}</h3>
            <p className="vs-who">{side.who}</p>
            <p className="vs-label">좋은 점</p>
            <ul>
              {side.pros.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <p className="vs-label">알고 사셔야 할 점</p>
            <ul>
              {side.cons.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {vs.myth ? (
        <div className="prose">
          <h2>{vs.myth.heading}</h2>
          {vs.myth.body.map((p) => (
            <p key={p}>{withBold(p)}</p>
          ))}
        </div>
      ) : null}

      {items.length > 0 ? (
        <div className="prose">
          <h2>고르실 때는</h2>
          <p>
            어느 쪽인지 정하셨다면, 조건에 맞는 것을 추려 드릴게요. 질문 몇 가지에 답하시면
            됩니다.
          </p>
          <div className="actions">
            {items.map((item) => (
              <Link key={item.slug} href={`/quiz/${item.slug}`} className="btn">
                {item.name} 찾기
              </Link>
            ))}
            {items.map((item) => (
              <Link key={`g-${item.slug}`} href={`/guide/${item.slug}`} className="btn">
                {item.name} 고르는 법
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {terms.length > 0 ? (
        <div className="prose">
          <h2>함께 보면 좋은 말</h2>
          <ul>
            {terms.map((t) => (
              <li key={t.slug}>
                <Link href={`/term/${t.slug}`}>{t.word}</Link> — {t.summary}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {vs.sources && vs.sources.length > 0 ? (
        <div className="prose">
          <h2>이 글이 근거로 삼은 것</h2>
          <ul className="fineprint">
            {vs.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="nofollow noopener">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="prose">
        <p className="fineprint">
          제품마다 사양과 표시가 다르고, 기준도 바뀔 수 있어요. 사시기 전에 해당 제품의 표시와
          사양을 직접 확인해 주세요.
        </p>
      </div>
    </article>
  );
}
