import type { Product } from './filter';

type Entry = { at: number; value: PopularResult };

export type PopularResult = {
  status: 'ok' | 'stale' | 'empty' | 'busy';
  products: Product[];
  checkedAt?: number;
  moreUrl?: string;
};

const FRESH_MS = 10 * 60 * 1000;
/** 쿠팡은 같은 검색어도 호출마다 결과가 달라, 빈 결과는 짧게만 재사용하고 곧 다시 찾는다 */
const EMPTY_MS = 60 * 1000;
const SPAM = ['정품', '100%', 'qr', '보장', '안심구매', '특가', '완판', '할인'];
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, '');

const store: Map<string, Entry> =
  ((globalThis as Record<string, unknown>).__popularCache as Map<string, Entry>) ??
  ((globalThis as Record<string, unknown>).__popularCache = new Map<string, Entry>());

/**
 * 검색어로 쿠팡 상품을 찾아, 상품명에 must 단어가 모두 있고 not 단어가 없는 것만
 * 로켓배송 우선으로 돌려준다. 같은 검색은 10분 재사용한다.
 */
export async function findPopular(
  keyword: string,
  must: string[],
  not: string[] = [],
  count = 6,
  search?: (k: string) => Promise<Product[] & { landingUrl?: string; checkedAt?: number }>,
  /** 이름이 같아도 가격이 다른 상품(용량·수량 차이)을 따로 남길지 */
  keepSameName = false,
): Promise<PopularResult> {
  const key = [keyword, ...must, '|', ...not, keepSameName ? '+same' : ''].join(' ');
  // 저장본(파일)을 읽을 때는 재사용하지 않는다. 읽기가 가볍고, 갱신된 저장본이 바로 보여야 한다
  const hit = search ? store.get(key) : undefined;
  if (hit && Date.now() - hit.at < (hit.value.products.length ? FRESH_MS : EMPTY_MS)) return hit.value;

  // 쿠팡을 직접 부르지 않고, 미리 받아 둔 저장본을 읽는다 (lib/coupang/snapshot.ts)
  const run = search ?? (await import('@/lib/coupang/snapshot')).snapshotSearch;
  try {
    const found = await run(keyword);
    const need = must.map(norm);
    const ban = not.map(norm);
    const seen = new Set<string>();
    const seenId = new Set<string>();
    const kept = found.filter((p) => {
      if (!p.id || !p.name || !p.url || !(p.price > 0)) return false;
      const name = norm(p.name);
      // 쿠팡은 용량·수량이 다른 옵션을 같은 상품 번호로 주기도 한다. 옵션을 남길 때는 가격까지 같아야 중복으로 본다
      const id = keepSameName ? `${p.id}:${p.price}` : p.id;
      if ((!keepSameName && seen.has(name)) || seenId.has(id)) return false;
      if (!need.every((w) => name.includes(w))) return false;
      if (ban.some((w) => name.includes(w))) return false;
      seen.add(name);
      seenId.add(id);
      return true;
    });
    const score = (p: Product) =>
      (p.isRocket ? 2 : 0) - (SPAM.some((w) => norm(p.name).includes(w)) || p.name.split(',')[0].length > 50 ? 4 : 0);
    const products = kept
      .map((p, i) => ({ p, i }))
      .sort((a, b) => score(b.p) - score(a.p) || a.i - b.i)
      .slice(0, count)
      .map((x) => x.p);
    const value: PopularResult = {
      status: products.length ? 'ok' : 'empty',
      products,
      checkedAt: found.checkedAt ?? Date.now(),
      moreUrl: found.landingUrl,
    };
    if (store.size > 2000) store.delete(store.keys().next().value as string);
    store.set(key, { at: Date.now(), value });
    return value;
  } catch (e) {
    console.error('[popular] 검색 실패', keyword, (e as Error).message);
    if (hit && hit.value.products.length) return { ...hit.value, status: 'stale' };
    return { status: 'busy', products: [] };
  }
}
