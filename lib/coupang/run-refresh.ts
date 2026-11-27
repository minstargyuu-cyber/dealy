import 'server-only';
import { coupangBlockedUntil, fetchByKey, hasCoupangKeys } from './client';
import { seedKeywords } from './keywords';
import { prunePrices, recordPrices } from './price-history';
import { refreshSnapshot, type RefreshResult } from './refresh';
import { readSnapshot } from './snapshot';

const num = (v: string | undefined, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback;
};

/**
 * 한 번 실행할 때 쿠팡을 부르는 횟수와 한 시간 최대 횟수.
 * 비공식 자료상 쿠팡은 한 시간 30회 이상이면 24시간 정지라서 17회로 시도한다 (2026-11-21 사용자 결정).
 * 한 번 막히면 10회로 낮추고, 또 막히면 멈춘다 (lib/coupang/refresh.ts). .env.local 에서 바꿀 수 있다.
 */
export const CALLS_PER_RUN = () => num(process.env.COUPANG_CALLS_PER_RUN, 17);
export const CALLS_PER_HOUR = () => num(process.env.COUPANG_CALLS_PER_HOUR, 17);

let running = false;

/** 정해 둔 검색어 중 일부를 실제 쿠팡에서 받아 저장본에 넣는다 */
export async function runRefresh(): Promise<RefreshResult | { stopped: 'no-keys' | 'already-running' }> {
  if (!hasCoupangKeys()) return { stopped: 'no-keys' };
  if (running) return { stopped: 'already-running' };
  running = true;
  try {
    const result = await refreshSnapshot({
      seeds: seedKeywords(),
      search: (k) => fetchByKey(k),
      blockedUntil: coupangBlockedUntil,
      perRun: CALLS_PER_RUN(),
      perHour: CALLS_PER_HOUR(),
    });
    // 새로 받은 목록의 오늘 가격을 기록한다 (가격 그래프용)
    const entries = readSnapshot().entries;
    for (const k of result.fetched) {
      const e = entries[k];
      if (e) recordPrices(e.products, e.at);
    }
    // 더 이상 목록에 없는 상품의 기록은 정리한다 (기록 파일이 끝없이 커지지 않게)
    if (result.fetched.length > 0) {
      const live = new Set<string>();
      for (const e of Object.values(entries)) for (const p of e.products) live.add(p.id);
      prunePrices(live, Date.now());
    }
    console.log('[refresh]', JSON.stringify({ ...result, fetched: result.fetched.length, failed: result.failed.length }));
    return result;
  } finally {
    running = false;
  }
}
