import type { Answers, Item } from '@/lib/quiz/types';
import { rankProducts, type Product } from './filter';
import { buildKeyword, buildKeywords, buildReason, getPriceRange } from './query';

export type Recommendation = {
  /** ok: 방금 찾음 / stale: 쿠팡이 바빠 직전 결과를 보여줌 / empty: 조건에 맞는 상품 없음 / busy: 보여줄 것이 없음 */
  status: 'ok' | 'stale' | 'empty' | 'busy';
  products: Product[];
  reason: string;
  keyword: string;
  /** 쿠팡에서 가격을 확인한 시각 (ms) */
  checkedAt?: number;
  /** 쿠팡 검색 결과 전체로 가는 파트너스 링크 */
  moreUrl?: string;
  /** 예산 안에 조건에 맞는 상품이 적어 예산을 넓혀 찾았는지 */
  widened?: boolean;
};

type Entry = { at: number; value: Recommendation };

export type Deps = {
  search: (keyword: string) => Promise<Product[] & { landingUrl?: string; checkedAt?: number }>;
  /** 품목 분류의 쿠팡 카테고리 베스트 상품 (한 번에 100개씩 받아 둔 것) */
  pool: (item: Item) => Product[] & { checkedAt?: number };
  now: () => number;
  cache: Map<string, Entry>;
};

/** 같은 답변 조합의 결과를 다시 쓰는 시간. 짧을수록 가격이 최신이고 쿠팡 호출이 늘어난다 */
export const FRESH_MS = 10 * 60 * 1000;
const WANT = 5;
const WANT_CORE = 3;
const MAX_ENTRIES = 2000;

// 서버가 살아 있는 동안 유지되는 저장소
const globalCache: Map<string, Entry> =
  ((globalThis as Record<string, unknown>).__recoCache as Map<string, Entry>) ??
  ((globalThis as Record<string, unknown>).__recoCache = new Map<string, Entry>());

export function cacheKey(item: Item, answers: Answers): string {
  return (
    item.slug +
    '|' +
    Object.keys(answers)
      .sort()
      .map((k) => `${k}=${answers[k]}`)
      .join('&')
  );
}

export async function recommend(
  item: Item,
  answers: Answers,
  deps: Partial<Deps> = {},
): Promise<Recommendation> {
  const now = deps.now ?? Date.now;
  const cache = deps.cache ?? globalCache;
  // 쿠팡을 직접 부르지 않고, 미리 받아 둔 저장본을 읽는다 (lib/coupang/snapshot.ts)
  const snap = deps.search ? null : await import('@/lib/coupang/snapshot');
  const search = deps.search ?? snap!.snapshotSearch;
  let pool: Deps['pool'] = () => [];
  if (deps.pool) pool = deps.pool;
  else if (snap) {
    const { CATEGORY_BEST } = await import('@/lib/coupang/keywords');
    pool = (it) => snap.bestPool(CATEGORY_BEST[it.category] ?? []);
  }

  const key = cacheKey(item, answers);
  // 저장본(파일)을 읽을 때는 재사용하지 않는다. 갱신된 저장본이 바로 보여야 한다
  const hit = deps.search ? cache.get(key) : undefined;
  if (hit && now() - hit.at < FRESH_MS) return hit.value;

  const reason = buildReason(item, answers);
  const range = getPriceRange(item, answers);

  try {
    // 쿠팡은 한 번에 10개만 주므로 검색어 여러 개로 후보를 넓힌다.
    // 저장본에는 "답 하나 + 품목" 검색어와 품목 기본 검색어가 있어, 이들을 모두 합쳐 고른다.
    const keyword = buildKeyword(item, answers);
    const keywords = [...new Set([...buildKeywords(item, answers, 99), item.baseKeyword])];
    const settled = await Promise.allSettled(keywords.map((k) => search(k)));
    const lists = settled.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
    // 검색 결과 뒤에 카테고리 베스트 상품을 붙인다 (품목 조건에 맞는 것만 순위에 남는다)
    const best = pool(item);
    const found = [...lists.flat(), ...best];
    const moreUrl = lists.flatMap((l) => (l.landingUrl ? [l.landingUrl] : []))[0];
    if (settled.every((r) => r.status === 'rejected')) {
      throw (settled[0] as PromiseRejectedResult).reason;
    }
    // 가격을 확인한 시각: 저장본에서 읽었으면 그중 가장 오래된 시각
    const times = [...lists, best].flatMap((l) => (typeof l.checkedAt === 'number' ? [l.checkedAt] : []));
    // 저장본에서 읽었으면 checkedAt이 있다. 직접 검색(테스트 등)이면 결과가 있으면 받은 것으로 본다
    const searched = lists.some((l) => l.checkedAt !== undefined || l.length > 0);
    let products = rankProducts(item, answers, found, range);
    if (products.length === 0 && !searched) {
      // 이 품목 검색어를 아직 받지 않았다 (베스트 목록에도 맞는 상품이 없음)
      return { status: 'busy', products: [], reason, keyword };
    }
    let widened = false;

    // 예산 안에 핵심 조건에 맞는 상품이 부족하면, 조건을 버리지 않고 예산을 조금 넓힌다
    const coreCount = (list: Product[]) => list.filter((p) => p.core).length;
    if (range && coreCount(products) < WANT_CORE) {
      const wider: [number, number] = [Math.floor(range[0] * 0.6), Math.ceil(range[1] * 1.5)];
      const again = rankProducts(item, answers, found, wider);
      // 조건에 맞는 상품이 예산 안에 하나도 없으면(브랜드를 고른 경우가 많다) 예산을 아예 풀어 본다.
      // 무명 저가품을 보여 주기보다, 예산을 넘더라도 고른 브랜드 제품을 보여 주는 쪽이 낫다
      const free = coreCount(again) === 0 && products.length === 0 ? rankProducts(item, answers, found, null) : [];
      const best = coreCount(free) > 0 ? free : again;
      if (coreCount(best) > coreCount(products) || (products.length === 0 && best.length > 0)) {
        products = best;
        widened = true;
      }
    }

    const value: Recommendation = {
      status: products.length > 0 ? 'ok' : 'empty',
      products: products.slice(0, WANT),
      reason,
      keyword,
      checkedAt: times.length ? Math.min(...times) : now(),
      moreUrl,
      widened,
    };
    if (cache.size >= MAX_ENTRIES) cache.delete(cache.keys().next().value as string);
    cache.set(key, { at: now(), value });
    return value;
  } catch (e) {
    console.error('[recommend] 검색 실패', key, (e as Error).message);
    if (hit && hit.value.products.length > 0) return { ...hit.value, status: 'stale' };
    return { status: 'busy', products: [], reason, keyword: buildKeyword(item, answers) };
  }
}
