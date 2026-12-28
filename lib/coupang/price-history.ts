import fs from 'node:fs';
import path from 'node:path';
// 저장본과 같은 까닭으로 빌드할 때 묶는다 (lib/coupang/snapshot.ts 의 설명을 보라).
// 아래 fs 는 갱신 작업과 시험에서만 쓴다 — 그쪽은 파일 경로를 직접 넘긴다.
import bundledHistory from '../../data/price-history.json';

/**
 * 상품 가격 기록. 쿠팡 API는 지난 가격을 주지 않으므로, 저장본을 새로 받을 때마다 그날 가격을 직접 쌓는다.
 * 하루에 한 점(같은 날 여러 번 받으면 마지막 값), 상품마다 최근 180일.
 *
 * 기록 범위: 쿠팡 전체 상품이 아니다. 우리가 미리 받아 두는 검색어·카테고리 베스트 목록
 * (lib/coupang/keywords.ts)에 실제로 들어온 상품만 쌓인다. 그래서
 *  - 목록에 처음 들어온 날부터 기록이 시작된다 (그 전 가격은 알 수 없다)
 *  - 목록에서 빠지면 기록이 끊긴다. 오래 안 보이는 상품은 prunePrices로 지운다
 * 따라서 화면에는 "3달 최저"가 아니라 "기록한 N일 중 최저"로 적어야 사실에 맞는다.
 */
export const HISTORY_PATH = path.join(process.cwd(), 'data', 'price-history.json');
const MAX_DAYS = 180;
const KST = 9 * 60 * 60 * 1000;

export type PricePoint = [day: string, price: number];
export type PriceTrack = { name: string; points: PricePoint[] };
type HistoryFile = Record<string, PriceTrack>;

const kstDay = (t: number) => new Date(t + KST).toISOString().slice(0, 10);

const memo = new Map<string, { mtime: number; data: HistoryFile }>();

/**
 * 경로를 안 넘기면 빌드할 때 묶어 둔 것을 준다 (사이트가 도는 곳에는 파일이 없다).
 * 경로를 넘기면 그 파일을 읽는다 — 파일이 바뀌지 않았으면 읽어 둔 것을 쓴다
 * (카드마다 그래프를 그려서 자주 읽는다).
 */
function read(file?: string): HistoryFile {
  if (!file) return (bundledHistory as unknown as HistoryFile) ?? {};
  try {
    const mtime = fs.statSync(file).mtimeMs;
    const hit = memo.get(file);
    if (hit && hit.mtime === mtime) return hit.data;
    const data = JSON.parse(fs.readFileSync(file, 'utf8')) as HistoryFile;
    memo.set(file, { mtime, data });
    return data;
  } catch {
    return {};
  }
}

/** 받아 온 상품들의 오늘 가격을 기록한다 */
export function recordPrices(products: { id: string; name: string; price: number }[], at: number, file = HISTORY_PATH): void {
  const data = read(file);
  const day = kstDay(at);
  let changed = false;
  for (const p of products) {
    if (!p.id || !(p.price > 0)) continue;
    const track = (data[p.id] ??= { name: p.name, points: [] });
    track.name = p.name;
    const last = track.points.at(-1);
    if (last && last[0] === day) {
      if (last[1] === p.price) continue;
      last[1] = p.price;
    } else {
      track.points.push([day, p.price]);
      if (track.points.length > MAX_DAYS) track.points.splice(0, track.points.length - MAX_DAYS);
    }
    changed = true;
  }
  if (!changed) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data));
  fs.renameSync(tmp, file);
  memo.delete(file);
}

/** 한 상품의 가격 기록 (없으면 undefined) */
export function priceHistory(id: string, file?: string): PriceTrack | undefined {
  return read(file)[id];
}

/** 그래프에 보여 줄 기간 (최근 3달) */
export const CHART_DAYS = 90;

export type PriceSummary = {
  points: PricePoint[];
  lo: number;
  hi: number;
  now: number;
  isLowest: boolean;
  /** 실제로 기록이 있는 기간 (첫 기록일부터 오늘까지 며칠) */
  spanDays: number;
  /** 화면에 쓸 기간 표현 ("7일", "3주", "2달") */
  spanLabel: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** 기록 기간을 사람이 읽는 말로 (과장하지 않는다) */
export function spanLabel(days: number): string {
  if (days < 14) return `${days}일`;
  if (days < 60) return `${Math.floor(days / 7)}주`;
  return `${Math.floor(days / 30)}달`;
}

/** 최근 days일 기록의 최저·최고·오늘 가격 */
export function priceSummary(track: PriceTrack | undefined, now: number, days = CHART_DAYS): PriceSummary | undefined {
  if (!track || track.points.length === 0) return undefined;
  const from = kstDay(now - days * DAY_MS);
  const points = track.points.filter((p) => p[0] >= from);
  if (points.length === 0) return undefined;
  const prices = points.map((p) => p[1]);
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);
  const cur = prices[prices.length - 1];
  const first = Date.parse(points[0][0] + 'T00:00:00Z');
  const spanDays = Math.max(1, Math.round((now + KST - first) / DAY_MS));
  return { points, lo, hi, now: cur, isLowest: cur === lo && hi > lo, spanDays, spanLabel: spanLabel(spanDays) };
}

/**
 * 더 이상 받지 않는 상품의 기록을 지운다.
 * 저장본에 없고, 마지막 기록이 keepDays일보다 오래된 상품을 뺀다 (파일이 끝없이 커지는 것을 막는다).
 */
export function prunePrices(liveIds: Set<string>, now: number, keepDays = 30, file = HISTORY_PATH): number {
  const data = read(file);
  const cutoff = kstDay(now - keepDays * DAY_MS);
  let removed = 0;
  for (const [id, track] of Object.entries(data)) {
    const last = track.points.at(-1);
    if (liveIds.has(id) || (last && last[0] >= cutoff)) continue;
    delete data[id];
    removed++;
  }
  if (removed === 0) return 0;
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data));
  fs.renameSync(tmp, file);
  memo.delete(file);
  return removed;
}
