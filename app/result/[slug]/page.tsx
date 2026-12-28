import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import PriceChart from '@/components/PriceChart';
import SaveButton from '@/components/SaveButton';
import ProductLink from '@/components/ProductLink';
import { priceHistory } from '@/lib/coupang/price-history';
import ProductList, { Meta, Photo } from '@/components/ProductList';
import ShareButtons from '@/components/ShareButtons';
import { isMockProduct } from '@/lib/coupang/mock';
import { answersToQuery, getItem, getItemsByCategory, parseAnswers, visibleOptions } from '@/lib/quiz';
import { findVerified } from '@/lib/picks/find';
import { tipFor } from '@/lib/quiz/tips';
import { recommend } from '@/lib/recommend/service';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// 한 번의 방문에서 제목 만들기와 화면 그리기가 쿠팡을 두 번 부르지 않게 한다
const load = cache(async (slug: string, query: string) => {
  const item = getItem(slug);
  if (!item) return null;
  const answers = parseAnswers(item, Object.fromEntries(new URLSearchParams(query)));
  if (!answers) return null;
  // 검증 상품 찾기가 실패해도 실시간 추천은 그대로 보여 준다
  const [result, verified] = await Promise.all([
    recommend(item, answers),
    findVerified(item, answers).catch(() => null),
  ]);
  return { item, answers, result, verified };
});

async function resolve(props: Props) {
  const { slug } = await props.params;
  const item = getItem(slug);
  if (!item) return { slug, item: null, data: null } as const;
  const answers = parseAnswers(item, await props.searchParams);
  if (!answers) return { slug, item, data: null } as const;
  return { slug, item, data: await load(slug, answersToQuery(item, answers)) } as const;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug, item, data } = await resolve(props);
  if (!item || !data) return {};
  const conditions = data.result.reason.replace(' 조건으로 찾았어요.', '');
  const first = data.verified?.product ?? data.result.products[0];
  const title = `${conditions} ${item.name} 추천`;
  return {
    title,
    description: `${data.result.reason} 지금 판매 중인 ${item.name}을(를) 확인해 보세요.`,
    // 결과 페이지는 검색용이 아니라 전환용이다. 답 조합마다 주소가 생기므로 상품 하나에만
    // 수십 개씩 쌓이고, 내용은 추천 상품만 다른 쌍둥이가 된다. 색인시키면 껍데기 페이지로
    // 감점받고, 같은 검색어를 두고 /guide/<상품>과 우리끼리 경쟁한다.
    // follow 는 남겨 둬서 여기 걸린 안내 페이지 링크는 타고 가게 한다.
    robots: { index: false, follow: true },
    openGraph: { title, images: first?.image ? [first.image] : undefined },
  };
}

export default async function ResultPage(props: Props) {
  const { slug, item, data } = await resolve(props);
  if (!item) notFound();
  if (!data) redirect(`/quiz/${slug}`);

  const { result, answers, verified } = data;
  // 미리 확인해 둔 상품이 쿠팡에서 팔리고 있으면 그것을 1순위로, 실시간 추천은 그 뒤에 둔다
  const sameName = (a: string, b: string) => a.replace(/\s+/g, '') === b.replace(/\s+/g, '');
  const live = verified
    ? result.products.filter((p) => p.id !== verified.product.id && !sameName(p.name, verified.product.name)).slice(0, 4)
    : result.products;
  const [best, ...others] = verified ? [verified.product, ...live] : live;

  // 방문자가 고른 답 (질문 순서대로)
  const chosen = item.questions.flatMap((q) => {
    const option = q.options.find((o) => o.value === answers[q.id]);
    return option ? [option] : [];
  });
  // 1순위 상품에서 확인된 조건과 확인되지 않은 조건
  const checkable = chosen.filter((o) => o.reason && !o.priceRange && (o.match || o.keyword));
  const confirmed = checkable.filter((o) => best?.matched?.includes(o.reason as string));
  const unconfirmed = checkable.filter((o) => !best?.matched?.includes(o.reason as string));
  const related = getItemsByCategory(item.category)
    .filter((i) => i.slug !== slug)
    .slice(0, 6);

  return (
    <>
      <Link href={`/quiz/${slug}`} className="back">
        ← 다시 답하기
      </Link>
      <p className="eyebrow">{item.name} 추천 결과</p>
      {item.alt && (
        <p className="alt-switch">
          {item.alt.ask} <Link href={`/quiz/${item.alt.slug}`}>{item.alt.label} →</Link>
        </p>
      )}

      {best ? (
        <>
          <h1 className="title">말씀해 주신 고민에는
            <br />이 제품이 가장 잘 맞아요.</h1>
          <div className="concerns">
            <p className="concerns-label">이렇게 답해 주셨어요</p>
            <ul>
              {chosen.map((o) => (
                <li key={o.label}>{o.label}</li>
              ))}
            </ul>
          </div>
          {result.widened && (
            <p className="notice">예산 안에서는 조건에 꼭 맞는 상품이 적어, 예산을 조금 넓혀 찾았어요.</p>
          )}
          {/* 열쇠가 있느냐가 아니라, 지금 내놓은 것이 정말 예시인가로 판단한다.
              배포한 사이트에는 열쇠가 없지만 저장본이 있어 진짜 상품을 보여 준다.
              예전 조건으로는 진짜 상품을 띄워 놓고 "예시입니다"라고 거짓말을 했다. */}
          {isMockProduct(best) && (
            <p className="notice">
              지금은 화면 확인용 예시 상품입니다. 쿠팡 키를 연결하면 실제 상품이 표시됩니다.
            </p>
          )}

          <section className="pick">
            <p className="pick-label">{verified ? 'BEST MATCH · 직접 확인한 상품' : 'BEST MATCH'}</p>
            <div className="product">
              <Photo product={best} />
              <div>
                <h2 className="product-name">{best.name}</h2>
                <Meta product={best} />
                <div className="product-actions">
                  <ProductLink href={best.url} slug={slug} productId={best.id} rank={1} className="cta">
                    제품 보러 가기
                  </ProductLink>
                  <SaveButton product={best} />
                </div>
                <p className="price-note">가격과 재고는 바뀔 수 있어요. 구매 전에 상품 페이지에서 확인해 주세요.</p>
                <PriceChart track={priceHistory(best.id)} />
              </div>
            </div>

            {verified && (
              <>
                {verified.copy.reasons.length > 0 && (
                  <div className="why">
                    <p className="why-label">이래서 권해요</p>
                    <ul>
                      {verified.copy.reasons.map((r) => (
                        <li key={r.answer}>
                          <strong>{r.answer}</strong>
                          <span>{r.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="why">
                  <p className="why-label">확인한 사실</p>
                  <ul>
                    {verified.pick.facts.map((f) => (
                      <li key={f}>
                        <span>{f}</span>
                      </li>
                    ))}
                    {verified.pick.voices && (
                      <li>
                        <strong>쓰는 분들이 많이 말하는 점</strong>
                        <span>{verified.pick.voices.join(' · ')}</span>
                      </li>
                    )}
                  </ul>
                </div>
                {verified.copy.cautions.length > 0 && (
                  <div className="why">
                    <p className="why-label">이런 분께는 덜 맞아요</p>
                    <ul>
                      {verified.copy.cautions.map((c) => (
                        <li key={c}>
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="why-note">
                      {verified.pick.source.label} 기준 · {verified.pick.checked} 확인. 용량과 구성은 상품 페이지에서 한 번 더
                      확인해 주세요.
                    </p>
                  </div>
                )}
              </>
            )}

            {!verified && confirmed.length > 0 && (
              <div className="why">
                <p className="why-label">이 제품을 고른 이유</p>
                <ul>
                  {confirmed.map((o) => (
                    <li key={o.label}>
                      <strong>{o.reason}</strong>
                      <span>{tipFor(o.reason) ?? '상품명에서 이 조건을 확인했어요.'}</span>
                    </li>
                  ))}
                </ul>
                {unconfirmed.length > 0 && (
                  <p className="why-note">
                    상품명만으로는 확인되지 않은 조건: {unconfirmed.map((o) => o.reason).join(', ')}. 상품 상세
                    설명에서 한 번 더 확인해 주세요.
                  </p>
                )}
              </div>
            )}
          </section>

          {others.length > 0 && (
            <section className="others">
              <p className="section-label">함께 볼 만한 제품</p>
              <div style={{ marginTop: 16 }}>
                <ProductList products={others} slug={slug} startRank={2} />
              </div>
            </section>
          )}

          {result.moreUrl && (
            <ProductLink href={result.moreUrl} slug={slug} productId="more" rank={0} className="cta ghost">
              비슷한 제품 더 보러 가기
            </ProductLink>
          )}
        </>
      ) : result.status === 'busy' ? (
        <>
          <h1 className="title">이 조건의 상품을 준비하고 있어요.</h1>
          <p className="reason">제품 정보를 가져오는 중이에요. 잠시 후 다시 확인해 주세요. 답변은 그대로 남아 있습니다.</p>
          <a className="cta" href={`/result/${slug}?${answersToQuery(item, answers)}`}>
            다시 확인하기
          </a>
        </>
      ) : (
        <>
          <h1 className="title">조건에 꼭 맞는 상품을 찾지 못했어요.</h1>
          <p className="reason">아래에서 조건을 하나만 바꿔 보세요.</p>
        </>
      )}

      <section className="refine">
        <p className="section-label">조건 하나만 바꿔 보기</p>
        {item.questions.map((q) => (
          <div className="refine-row" key={q.id}>
            <p className="refine-q">{q.text}</p>
            <div className="chips">
              {visibleOptions(q, answers).map((o) => {
                const current = answers[q.id] === o.value;
                const href = `/result/${slug}?${answersToQuery(item, { ...answers, [q.id]: o.value })}`;
                return current ? (
                  <span className="chip on" key={o.value} aria-current="true">
                    {o.label}
                  </span>
                ) : (
                  <Link className="chip" key={o.value} href={href} rel="nofollow" prefetch={false}>
                    {o.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      <div className="actions">
        {best && <ShareButtons title={`${item.name} 추천 결과`} />}
        <Link href={`/quiz/${slug}`} className="btn">
          처음부터 다시 하기
        </Link>
      </div>

      {related.length > 0 && (
        <section className="related">
          <p className="section-label">다른 품목도 찾아보기</p>
          <div className="chips" style={{ marginTop: 14 }}>
            {related.map((r) => (
              <Link className="chip" key={r.slug} href={`/quiz/${r.slug}`}>
                {r.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
