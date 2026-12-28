import fs from 'node:fs';
import { HISTORY_PATH, priceHistory, priceSummary } from '@/lib/coupang/price-history';
import { readSnapshot, SNAPSHOT_PATH } from '@/lib/coupang/snapshot';
import type { Product } from '@/lib/recommend/filter';

/**
 * 담아둔 상품의 "지금"을 찾아 준다.
 *
 * 담은 목록은 그 사람 브라우저에만 있으므로, 화면이 id 들을 보내 오면
 * 쿠팡 저장본에서 지금 가격을, 가격 기록에서 최저가를 찾아 돌려준다.
 * 쿠팡 API 는 부르지 않는다. 이미 받아 둔 파일만 읽는다.
 */

export type SavedNow = {
  id: string;
  /** 지금 가격. 저장본에서 사라졌으면 없다 (0원으로 보이면 안 된다) */
  price?: number;
  /** 우리 저장본에서 더는 보이지 않는 상품 */
  gone: boolean;
  /** 기록 중 가장 낮았던 가격 */
  low?: number;
  /** 기록이 있는 기간 ("7일", "3주") */
  spanLabel?: string;
  /** 지금이 기록 중 최저가인가 */
  isLowest?: boolean;
};

/** 한 번에 볼 수 있는 상품 수. 담아둘 수 있는 최대와 맞춘다 */
export const SAVED_LOOKUP_MAX = 100;

/**
 * 저장본은 검색어별로 저장되어 있어 id 로 바로 찾을 수 없다.
 * 읽을 때 한 번 색인을 만들어 두고, 파일이 바뀌지 않으면 다시 만들지 않는다
 * (snapshot.ts 의 방식과 같다).
 */
const memo = new Map<string, { mtime: number; index: Map<string, Product> }>();

function index(file?: string): Map<string, Product> {
  let mtime = 0;
  if (!file) {
    // 빌드할 때 묶어 둔 저장본. 도는 동안에는 바뀌지 않으므로 한 번 만들어 계속 쓴다.
    const hit = memo.get('');
    if (hit) return hit.index;
    const out = new Map<string, Product>();
    for (const entry of Object.values(readSnapshot().entries)) {
      for (const p of entry.products) if (!out.has(p.id)) out.set(p.id, p);
    }
    memo.set('', { mtime: 0, index: out });
    return out;
  }
  try {
    mtime = fs.statSync(file).mtimeMs;
  } catch {
    return new Map();
  }
  const hit = memo.get(file);
  if (hit && hit.mtime === mtime) return hit.index;

  const out = new Map<string, Product>();
  for (const entry of Object.values(readSnapshot(file).entries)) {
    for (const p of entry.products) if (!out.has(p.id)) out.set(p.id, p);
  }
  memo.set(file, { mtime, index: out });
  return out;
}

export function lookupSaved(ids: string[], file?: string, historyFile?: string): SavedNow[] {
  const byId = index(file);
  const seen = new Set<string>();
  const out: SavedNow[] = [];
  const now = Date.now();

  for (const raw of ids) {
    if (out.length >= SAVED_LOOKUP_MAX) break;
    const id = typeof raw === 'string' ? raw.trim() : '';
    if (!id || seen.has(id)) continue;
    seen.add(id);

    const p = byId.get(id);
    if (!p) {
      out.push({ id, gone: true });
      continue;
    }
    const row: SavedNow = { id, price: p.price, gone: false };
    const s = priceSummary(priceHistory(id, historyFile), now);
    if (s && s.points.length >= 2) {
      row.low = s.lo;
      row.spanLabel = s.spanLabel;
      // 최저가 여부는 "지금 저장본 가격"으로 판단한다.
      // 기록의 마지막 점은 저장본보다 오래됐을 수 있어, 그걸 쓰면
      // 19,360원을 보여 주면서 "최저가예요"라고 말하는 일이 생긴다
      row.isLowest = p.price <= s.lo;
    }
    out.push(row);
  }
  return out;
}
