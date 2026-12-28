import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import ProductLink from '@/components/ProductLink';
import { searchStored } from '@/lib/coupang/snapshot';
import { getGuessProduct } from '@/lib/guess/beauty';
import { getItem } from '@/lib/quiz';
import { findPopular } from '@/lib/recommend/popular';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ type: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type Target = { label: string; keyword: string; must: string[]; not: string[]; quiz?: string; custom: boolean };

/** 직접 입력한 말에서 검색에 쓸 수 있는 글자만 남긴다 */
function clean(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[^0-9A-Za-z가-힣 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 30);
}

async function resolveTarget(props: Props): Promise<Target | null> {
  const { type } = await props.params;
  if (type === 'search') {
    const q = clean((await props.searchParams).q);
    if (q.length < 2) return null;
    return { label: q, keyword: q, must: q.split(' '), not: [], custom: true };
  }
  const product = getGuessProduct(type);
  if (!product) return null;
  const item = product.quiz ? getItem(product.quiz) : undefined;
  const keyword = product.kw ?? product.name;
  return {
    label: product.name,
    keyword,
    // 맞춤 질문이 있는 품목은 그쪽에서 다듬어 둔 제외 단어를 함께 쓴다
    must: product.name.replace(/[·]/g, ' ').split(/\s+/).filter(Boolean).slice(0, 2),
    not: [...(product.not ?? []), ...(item && item.slug !== 'cleanser' ? item.exclude : [])],
    quiz: product.quiz,
    custom: false,
  };
}

// 직접 입력한 말은 미리 받아 둔 상품 안에서 찾는다 (쿠팡 검색 한도)
const load = cache(async (keyword: string, must: string, not: string, custom: boolean) =>
  findPopular(keyword, must ? must.split('|') : [], not ? not.split('|') : [], 6, custom ? searchStored : undefined),
);

export async function generateMetadata(props: Props): Promise<Metadata> {
  const target = await resolveTarget(props);
  if (!target) return {};
  return {
    title: `지금 인기 있는 ${target.label}`,
    description: `지금 판매 중인 ${target.label} 인기 상품을 모았습니다.`,
    // 이 페이지에는 우리가 쓴 글이 없다. 제목 한 줄에 쿠팡 상품 목록이 전부라, 쿠팡이
    // 보여 주는 것을 그대로 옮긴 꼴이다. 이런 페이지 91개를 색인시키면 껍데기 페이지로
    // 감점받고, 쿠팡을 상대로 이길 수도 없다. 생각 맞히기 놀이를 받쳐 주는 화면이지
    // 검색으로 들어올 곳이 아니다. follow 는 남겨 안내 페이지 링크는 타고 가게 한다.
    robots: { index: false, follow: true },
  };
}

const price = (n: number) => `${n.toLocaleString('ko-KR')}원`;

export default async function ShopPage(props: Props) {
  const target = await resolveTarget(props);
  if (!target) notFound();
  const { type } = await props.params;
  const result = await load(target.keyword, target.must.join('|'), target.not.join('|'), target.custom);

  return (
    <>
      <Link href="/game/beauty" className="back">
        ← 생각 맞히기로 돌아가기
      </Link>
      <p className="eyebrow">인기 상품</p>
      <h1 className="title">지금 많이 찾는 {target.label}</h1>

      {result.products.length > 0 ? (
        <>
          {result.status === 'stale' && (
            <p className="notice">조금 전에 확인한 결과입니다. 최신 가격은 상품 페이지에서 확인해 주세요.</p>
          )}
          <ul className="others-list" style={{ marginTop: 32 }}>
            {result.products.map((p, i) => (
              <li key={`${p.id}-${i}`}>
                <div className="product-img">
                  {p.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image} alt={p.name} width={400} height={400} loading="lazy" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="ph">IMAGE</span>
                  )}
                </div>
                <div>
                  <h2 className="product-name">{p.name}</h2>
                  <div className="product-meta">
                    <span className="price">{price(p.price)}</span>
                    {p.isRocket && <span className="badge">로켓배송</span>}
                  </div>
                  <ProductLink href={p.url} slug={`shop-${type}`} productId={p.id} rank={i + 1} className="cta ghost">
                    제품 보러 가기
                  </ProductLink>
                </div>
              </li>
            ))}
          </ul>
          {result.moreUrl && (
            <ProductLink href={result.moreUrl} slug={`shop-${type}`} productId="more" rank={0} className="cta">
              {target.label} 더 보러 가기
            </ProductLink>
          )}
          <p className="price-note">
가격과 재고는 판매처에서 달라질 수 있어요.
          </p>
        </>
      ) : result.status === 'busy' ? (
        <>
          <p className="reason">상품 정보를 준비하고 있어요. 잠시 후 다시 확인해 주세요.</p>
          <a className="cta" href="">
            다시 확인하기
          </a>
        </>
      ) : (
        <p className="reason">지금은 보여 드릴 상품을 찾지 못했어요.</p>
      )}

      <div className="actions">
        {target.quiz && (
          <Link href={`/quiz/${target.quiz}`} className="btn">
            나에게 맞는 제품 찾기
          </Link>
        )}
        <Link href="/game/beauty" className="btn">
          생각 맞히기 한 번 더
        </Link>
      </div>
    </>
  );
}
