import type { SeedKeyword } from './keywords';
import { normKeyword, readSnapshot, SNAPSHOT_PATH, writeSnapshot, type SnapList } from './snapshot';

const HOUR = 60 * 60 * 1000;
/** 한 번 막힌 뒤의 한 시간 최대 호출 수 */
export const MIN_CAP = 10;

export type RefreshOptions = {
  seeds: SeedKeyword[];
  /** 실제 쿠팡 호출 (검색어, 카테고리 베스트, 골드박스) */
  search: (keyword: string) => Promise<SnapList>;
  /** 쿠팡이 한도 초과를 알려 온 뒤 다시 부를 수 있는 시각 (없으면 0) */
  blockedUntil?: () => number;
  /** 이번에 부를 최대 횟수 */
  perRun: number;
  /** 어떤 한 시간 동안에도 넘지 않을 호출 수 (여러 번 실행돼도 지킨다) */
  perHour: number;
  now?: () => number;
  file?: string;
};

export type RefreshResult = {
  fetched: string[];
  failed: string[];
  /** 아직 한 번도 받지 못한 검색어 수 */
  missing: number;
  stopped?: 'blocked' | 'hour-limit' | 'nothing-to-do' | 'halted';
  blockedUntil?: number;
};

const KST = 9 * HOUR;

/** 가장 최근에 지나간 "매일 한국 시각 HH:MM" (ms) */
export function lastDailyKst(now: number, minutes: number): number {
  const day = 24 * HOUR;
  const todayStartKst = Math.floor((now + KST) / day) * day - KST;
  const today = todayStartKst + minutes * 60 * 1000;
  return today <= now ? today : today - day;
}

/** 다시 받을 때가 됐는지 */
function isDue(s: SeedKeyword, at: number | undefined, now: number): boolean {
  if (at === undefined) return true;
  if (s.dailyAtKstMin !== undefined && at < lastDailyKst(now, s.dailyAtKstMin)) return now - at >= HOUR;
  return now - at >= (s.minAgeMs ?? HOUR);
}

/** 매일 새로 받아야 하는 목록 (베스트·특가·글 상품처럼 순위가 날마다 바뀌는 것) */
const isDaily = (s: SeedKeyword) => s.dailyAtKstMin !== undefined || (s.minAgeMs ?? 0) >= 24 * HOUR;

/**
 * 받을 순서:
 * 1) 하루가 지난 매일 목록 (중요한 것부터). 새 검색어가 계속 늘어도 장보기·특가가 밀려 멈추지 않게 한다
 * 2) 아직 없는 것 (중요한 것부터)
 * 3) 오래된 것 (중요도를 곱해서)
 */
export function refreshOrder(seeds: SeedKeyword[], entries: Record<string, { at: number }>, now: number): string[] {
  return seeds
    .map((s) => {
      const at = entries[normKeyword(s.keyword)]?.at;
      const age = at === undefined ? Infinity : now - at;
      const tier = at !== undefined && isDaily(s) ? 2 : at === undefined ? 1 : 0;
      return { k: normKeyword(s.keyword), tier, score: at === undefined ? s.weight : age * s.weight, due: isDue(s, at, now) };
    })
    // 정해 둔 간격(기본 한 시간)이 지나지 않은 것은 다시 받지 않는다
    .filter((x) => x.due)
    .sort((a, b) => b.tier - a.tier || b.score - a.score)
    .map((x) => x.k);
}

/** 정해 둔 검색어 중 일부를 쿠팡에서 받아 저장본을 갱신한다. 한도를 넘지 않게 스스로 멈춘다 */
export async function refreshSnapshot(opt: RefreshOptions): Promise<RefreshResult> {
  const now = opt.now ?? Date.now;
  const file = opt.file ?? SNAPSHOT_PATH;
  const data = structuredClone(readSnapshot(file));
  const result: RefreshResult = { fetched: [], failed: [], missing: 0 };
  const countMissing = () => opt.seeds.filter((s) => !data.entries[normKeyword(s.keyword)]).length;

  data.blockedUntil = Math.max(data.blockedUntil ?? 0, opt.blockedUntil?.() ?? 0) || undefined;
  if ((data.blockedUntil ?? 0) > now()) {
    writeSnapshot(data, file);
    return { ...result, missing: countMissing(), stopped: 'blocked', blockedUntil: data.blockedUntil };
  }
  if (data.halted) return { ...result, missing: countMissing(), stopped: 'halted' };
  data.calls = data.calls.filter((t) => t > now() - HOUR);
  const perHour = Math.min(opt.perHour, data.cap ?? Infinity);
  const allowance = Math.min(opt.perRun, perHour - data.calls.length);
  if (allowance <= 0) return { ...result, missing: countMissing(), stopped: 'hour-limit' };

  const order = refreshOrder(opt.seeds, data.entries, now());
  if (order.length === 0) return { ...result, missing: countMissing(), stopped: 'nothing-to-do' };

  try {
    for (const keyword of order.slice(0, allowance)) {
      data.calls.push(now());
      try {
        const list = await opt.search(keyword);
        data.entries[keyword] = {
          at: now(),
          products: list.map(({ id, name, price, image, url, isRocket, best }) => ({ id, name, price, image, url, isRocket, ...(best ? { best } : {}) })),
          landingUrl: list.landingUrl,
        };
        result.fetched.push(keyword);
      } catch {
        result.failed.push(keyword);
        const until = opt.blockedUntil?.() ?? 0;
        if (until > now()) {
          data.blockedUntil = until;
          // 한도 초과 대응: 처음 막히면 한 시간 10번으로 낮추고, 또 막히면 멈춘다 (쿠팡은 초과 3회면 이용 제한)
          data.blocks = [...(data.blocks ?? []), now()];
          if (data.blocks.length === 1) data.cap = MIN_CAP;
          else data.halted = true;
          result.stopped = 'blocked';
          result.blockedUntil = until;
          break;
        }
      }
    }
  } finally {
    writeSnapshot(data, file);
  }
  return { ...result, missing: countMissing() };
}
