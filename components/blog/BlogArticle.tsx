import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import PriceSpark from '@/components/PriceSpark';
import ProductLink from '@/components/ProductLink';
import type { BlogPost, CompareTable } from '@/lib/blog/posts';
import type { ResolvedPick, ResolvedPost } from '@/lib/blog/resolve';
import { blogPostingLd } from '@/lib/schema';
import { DISCLOSURE } from '@/lib/site';

const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;
const dot = (d: string) => d.replaceAll('-', '.');

/** 상품 칸 하나: 같은 조건의 상품을 최대 3개까지 나란히 보여 줘서 직접 고르게 한다 */
function PickBlock({ r, slug, id, rankStart }: { r: ResolvedPick; slug: string; id: string; rankStart: number }) {
  return (
    <div className="pick-block" id={id}>
      <p className="pick-note">
        {r.verified ? <em>직접 확인한 상품</em> : null}
        {r.pick.note}
      </p>
      {r.products.length === 0 ? (
        <p className="post-pick-wait">제품 정보를 가져오는 중이에요. 조금 뒤에 다시 와 주세요.</p>
      ) : (
        <ul className="pick-row">
          {r.products.map((p, i) => (
            <li key={p.id}>
              <ProductLink href={p.url} slug={slug} productId={p.id} rank={rankStart + i} className="pick-card">
                <span className="pick-img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt={p.name} width={400} height={400} loading="lazy" referrerPolicy="no-referrer" />
                  {i === 0 && <span className="pick-badge">추천</span>}
                </span>
                <span className="pick-name">{p.name}</span>
                <span className="pick-price">
                  {won(p.price)}
                  {p.isRocket && <em>로켓</em>}
                </span>
                <PriceSpark id={p.id} />
              </ProductLink>
            </li>
          ))}
        </ul>
      )}
      {r.resultHref && (
        <Link href={r.resultHref} className="pick-more">
          내 조건으로 다시 찾기 →
        </Link>
      )}
    </div>
  );
}

/** 비교표: 열마다 상품 사진과 쿠팡 링크를 붙여서 "이게 플스, 이게 닌텐도"를 바로 알 수 있게 */
function Table({ t, cols, slug }: { t: CompareTable; cols: ResolvedPick[]; slug: string }) {
  return (
    <div className="post-table-wrap">
      <table className="post-table">
        <caption>{t.caption}</caption>
        <thead>
          <tr>
            <th scope="col" />
            {t.columns.map((c, i) => {
              const p = cols[i]?.products[0];
              return (
                <th key={c} scope="col">
                  {p ? (
                    <ProductLink href={p.url} slug={slug} productId={p.id} rank={90 + i} className="th-product">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image} alt={p.name} width={400} height={400} loading="lazy" referrerPolicy="no-referrer" />
                      <b>{c}</b>
                      <span>{won(p.price)}</span>
                    </ProductLink>
                  ) : (
                    <b>{c}</b>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {t.rows.map((row) => (
            <tr key={row.name}>
              <th scope="row">{row.name}</th>
              {row.cells.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 고민 해결 블로그 글: 제목 → 표지 사진 → 공감 → 체크리스트 → 섹션(본문 · 비교표 · 상품) → 자주 묻는 질문 → AI 맞춤 추천 */
export default function BlogArticle({ post, resolved, related }: { post: BlogPost; resolved: ResolvedPost; related: BlogPost[] }) {
  const slug = `blog-${post.slug}`;
  const firstQuiz = post.sections.flatMap((s) => s.picks ?? []).find((p) => p.item)?.item;
  let rank = 1;

  return (
    <article className="post">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingLd(post)) }} />
      <Breadcrumb
        items={[
          { name: '홈', href: '/' },
          { name: '고민 해결', href: '/concern' },
          { name: post.title, href: `/concern/${post.slug}` },
        ]}
      />
      <header className="post-head">
        <span className="tag">{post.tag}</span>
        <h1 className="post-title">{post.title}</h1>
        <p className="post-meta">
          DEALY. 에디터 · {dot(post.date)}
        </p>
      </header>

      <figure className="post-cover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.cover.image} alt="" width={1280} height={720} />
        <figcaption>사진 {post.cover.credit}</figcaption>
      </figure>
      <p className="post-disclosure">{DISCLOSURE}</p>

      <div className="post-body">
        {post.lead.map((t) => (
          <p key={t}>{t}</p>
        ))}

        <aside className="post-check">
          <p className="post-check-title">먼저 이것만 챙기세요</p>
          <ul>
            {post.checklist.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </aside>

        {post.sections.map((sec, i) => (
          <section key={sec.heading} className="post-sec">
            <h2>{sec.heading}</h2>
            {sec.body.map((t) => (
              <p key={t}>{t}</p>
            ))}
            {sec.table && <Table t={sec.table} cols={resolved.tables[i] ?? []} slug={slug} />}
            {(resolved.picks[i] ?? []).map((r, j) => {
              const start = rank;
              rank += Math.max(1, r.products.length);
              return <PickBlock key={r.pick.note} r={r} slug={slug} id={`pick-${i}-${j}`} rankStart={start} />;
            })}
          </section>
        ))}

        <section className="post-faq">
          <h2>자주 묻는 질문</h2>
          {post.faq.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>

        <Link href={firstQuiz ? `/quiz/${firstQuiz}` : '/ai'} className="post-cta">
          <span>
            <b>내 상황에 딱 맞게 고르고 싶다면?</b>
            <span>질문 몇 가지에 답하면 AI 맞춤 추천이 골라 드려요</span>
          </span>
          <em>AI 추천 시작하기 →</em>
        </Link>
      </div>

      {related.length > 0 && (
        <section className="post-related">
          <h2>이런 글도 많이 봐요</h2>
          <ul>
            {related.map((p) => (
              <li key={p.slug}>
                <Link href={`/concern/${p.slug}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.cover.image} alt="" width={480} height={300} loading="lazy" />
                  <span>
                    <b>{p.title}</b>
                    <span>{p.summary}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
