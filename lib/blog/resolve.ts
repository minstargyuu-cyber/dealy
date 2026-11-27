import { snapshotSearch } from '@/lib/coupang/snapshot';
import { findVerified } from '@/lib/picks/find';
import { isUsedGeneral } from '@/lib/quiz/condition';
import { answersToQuery, getItem, parseAnswers } from '@/lib/quiz';
import type { Product } from '@/lib/recommend/filter';
import { recommend } from '@/lib/recommend/service';
import type { BlogPick, BlogPost } from './posts';

export type ResolvedPick = {
  pick: BlogPick;
  /** 1순위부터 pick.count개 (비교해서 고를 수 있게). 아직 받지 않았으면 빈 배열 */
  products: Product[];
  /** 품목 질문지로 고른 상품이면 조건을 바꿔 다시 찾는 주소 */
  resultHref?: string;
  /** 1순위가 직접 확인해 둔 상품인지 */
  verified: boolean;
};

const sameName = (a: string, b: string) => a.replace(/\s+/g, '') === b.replace(/\s+/g, '');

/** 이름이 같거나 id가 같은 상품(용량만 다른 옵션)은 한 번만 */
function uniq(list: Product[], n: number): Product[] {
  const out: Product[] = [];
  for (const p of list) {
    if (!p.image || !p.url || p.price <= 0) continue;
    if (out.some((o) => o.id === p.id || sameName(o.name, p.name))) continue;
    out.push(p);
    if (out.length >= n) break;
  }
  return out;
}

/** 글의 상품 칸 하나를 저장본의 실제 상품들로 바꾼다. spare만큼 여분을 더 받아 둔다 (글 안 중복 제거용) */
export async function resolvePick(pick: BlogPick, spare = 0): Promise<ResolvedPick> {
  const n = (pick.count ?? 3) + spare;
  if (pick.item) {
    const item = getItem(pick.item);
    const answers = item ? parseAnswers(item, pick.answers ?? {}) : null;
    if (!item || !answers) return { pick, products: [], verified: false };
    const [result, verified] = await Promise.all([recommend(item, answers), findVerified(item, answers).catch(() => null)]);
    // 가장 중요한 조건(예: 선물 종류)에 맞는 상품이 있으면 그것만 (장난감 칸에 목도리가 섞이지 않게)
    const core = result.products.filter((p) => p.core);
    const list = core.length > 0 ? core : result.products;
    return {
      pick,
      products: uniq(verified ? [verified.product, ...list] : list, n),
      resultHref: `/result/${item.slug}?${answersToQuery(item, answers)}`,
      verified: Boolean(verified),
    };
  }
  const list = pick.keyword ? await snapshotSearch(pick.keyword) : [];
  const has = (name: string, w: string) => name.toLowerCase().includes(w.toLowerCase());
  const ok = (name: string) => (!pick.match || pick.match.some((w) => has(name, w))) && !pick.avoid?.some((w) => has(name, w));
  return { pick, products: uniq(list.filter((p) => ok(p.name) && !isUsedGeneral(p.name)), n), verified: false };
}

export type ResolvedPost = {
  /** 섹션마다 본문 상품 칸들 */
  picks: ResolvedPick[][];
  /** 섹션마다 비교표 열 상품 (없으면 빈 배열) */
  tables: ResolvedPick[][];
};

const SPARE = 4;

/** 글 안에서 앞 칸에 이미 나온 상품은 뒤 칸에서 빼고, 칸마다 정해진 수만큼 남긴다 */
export function dedupePicks(sections: ResolvedPick[][]): ResolvedPick[][] {
  const seen = new Set<string>();
  return sections.map((sec) =>
    sec.map((r) => {
      const n = r.pick.count ?? 3;
      const fresh = r.products.filter((p) => !seen.has(p.id));
      // 새 상품이 하나도 없으면 겹치더라도 비워 두지 않는다
      const products = (fresh.length > 0 ? fresh : r.products).slice(0, n);
      products.forEach((p) => seen.add(p.id));
      return { ...r, products };
    }),
  );
}

export async function resolvePost(post: BlogPost): Promise<ResolvedPost> {
  const [rawPicks, tables] = await Promise.all([
    Promise.all(post.sections.map((s) => Promise.all((s.picks ?? []).map((p) => resolvePick(p, SPARE))))),
    Promise.all(post.sections.map((s) => Promise.all((s.table?.picks ?? []).map((p) => resolvePick({ ...p, count: 1 }))))),
  ]);
  return { picks: dedupePicks(rawPicks), tables };
}

/** 본문 상품 칸의 1순위 상품들과 그 칸의 위치 (인기 해결템, 표지용) */
export function leadProducts(post: BlogPost, r: ResolvedPost): { product: Product; anchor: string }[] {
  const out: { product: Product; anchor: string }[] = [];
  r.picks.forEach((sec, i) =>
    sec.forEach((pick, j) => {
      const p = pick.products[0];
      if (p && !out.some((o) => o.product.id === p.id)) out.push({ product: p, anchor: `pick-${i}-${j}` });
    }),
  );
  return out;
}

/** 표지와 카드에 쓸 대표 상품 n개 */
export async function coverProducts(post: BlogPost, n = 2): Promise<Product[]> {
  return leadProducts(post, await resolvePost(post))
    .slice(0, n)
    .map((x) => x.product);
}
