import type { Metadata } from 'next';
import Link from 'next/link';
import ProductLink from '@/components/ProductLink';
import ProductList from '@/components/ProductList';
import SearchForm from '@/components/SearchForm';
import { searchItems } from '@/lib/quiz';
import { searchStored } from '@/lib/coupang/snapshot';
import { findPopular } from '@/lib/recommend/popular';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '상품 검색',
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** 검색에 쓸 수 있는 글자만 남긴다 */
function clean(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[^0-9A-Za-z가-힣 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 30);
}

export default async function SearchPage({ searchParams }: Props) {
  const q = clean((await searchParams).q);
  const items = q ? searchItems(q) : [];
  // 쿠팡 검색 한도 때문에, 직접 검색은 미리 받아 둔 상품 안에서 찾는다
  const result = q.length >= 2 ? await findPopular(q, q.split(' '), [], 8, searchStored) : null;

  return (
    <>
      <p className="eyebrow">상품 검색</p>
      <h1 className="title">{q ? `‘${q}’ 검색 결과` : '무엇을 찾으세요?'}</h1>
      <SearchForm defaultValue={q} />

      {items.length > 0 && (
        <section style={{ marginTop: 40 }}>
          <p className="section-label" style={{ marginTop: 0 }}>
            질문에 답하고 맞춤 추천 받기
          </p>
          <ul className="rows" style={{ marginTop: 16 }}>
            {items.map((it) => (
              <li className="row" key={it.slug}>
                <Link href={`/quiz/${it.slug}`}>
                  <span className="row-num">추천</span>
                  <span className="row-name">
                    {it.name}
                    <span className="row-desc">질문 {it.questions.length}개로 나에게 맞는 제품 찾기</span>
                  </span>
                  <span className="row-arrow" aria-hidden>
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {result && result.products.length > 0 && (
        <section style={{ marginTop: 40 }}>
          <p className="section-label" style={{ marginTop: 0 }}>
            찾은 제품
          </p>
          <div style={{ marginTop: 16 }}>
            <ProductList products={result.products} slug={`search`} />
          </div>
          {result.moreUrl && (
            <ProductLink href={result.moreUrl} slug="search" productId="more" rank={0} className="cta" >
              ‘{q}’ 제품 더 보러 가기
            </ProductLink>
          )}
          <p className="price-note">가격과 재고는 바뀔 수 있어요. 구매 전에 상품 페이지에서 확인해 주세요.</p>
        </section>
      )}

      {result && result.products.length === 0 && (
        <p className="reason">
          {result.status === 'busy'
            ? '상품 정보를 준비하고 있어요. 잠시 후 다시 검색해 주세요.'
            : '준비해 둔 상품 중에는 맞는 것이 없어요. 위의 맞춤 추천을 이용하시거나 다른 말로 검색해 보세요.'}
        </p>
      )}
    </>
  );
}
