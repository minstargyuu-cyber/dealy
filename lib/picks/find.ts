import type { Answers, Item } from '@/lib/quiz/types';
import type { Product } from '@/lib/recommend/filter';
import { findPopular } from '@/lib/recommend/popular';
import { getPriceRange } from '@/lib/recommend/query';
import { copyFor, rankPicks, type Pick, type PickCopy } from './index';

export type Verified = {
  pick: Pick;
  product: Product;
  copy: PickCopy;
};

type Search = (k: string) => Promise<Product[] & { landingUrl?: string }>;

/**
 * 쿠팡에서 확인할 검증 상품 수 (하나당 쿠팡 호출 1회).
 * 검색은 상품별로 10분 재사용하므로, 방문자가 늘어도 호출 수는 검증 상품 수를 넘지 않는다.
 * 1·2순위가 예산을 벗어나도 3순위가 맞을 수 있어 3개까지 본다.
 */
const TRY = 3;

/**
 * 방문자의 답에 맞는 검증 상품을 쿠팡에서 찾아, 실제로 팔고 있고 예산 안에 드는 것 하나를 돌려준다.
 * 이름이 정확히 일치하는 상품이 없으면 null (엉뚱한 상품에 설명을 붙이지 않는다).
 */
export async function findVerified(item: Item, answers: Answers, search?: Search): Promise<Verified | null> {
  const candidates = rankPicks(item, answers).slice(0, TRY);
  if (candidates.length === 0) return null;
  const range = getPriceRange(item, answers);

  const found = await Promise.all(
    candidates.map((pick) => findPopular(pick.search, pick.must, pick.not ?? [], 10, search, true)),
  );
  for (let i = 0; i < candidates.length; i++) {
    const inBudget = found[i].products.filter((p) => !range || (p.price >= range[0] && p.price <= range[1]));
    // 로켓배송 우선, 그다음 낮은 가격
    const product = [...inBudget].sort((a, b) => Number(b.isRocket) - Number(a.isRocket) || a.price - b.price)[0];
    if (product) return { pick: candidates[i], product, copy: copyFor(item, answers, candidates[i]) };
  }
  return null;
}
