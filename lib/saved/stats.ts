import fs from 'node:fs';
import path from 'node:path';

/**
 * 어떤 상품이 많이 담기는지 세는 집계.
 *
 * 개인을 식별하는 값은 저장하지 않는다. 날짜(한국 시각) → 상품 id → 횟수, 이것뿐이다.
 * 누가 담았는지는 알 수 없고 알 필요도 없다. 운영 판단("이 상품이 반응이 좋다")에만 쓴다.
 */

export const STATS_PATH = path.join(process.cwd(), 'data', 'stats.json');

/** 날짜 → 상품 id → 담긴 횟수 */
export type SavedCounts = Record<string, Record<string, number>>;

const KST = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const KEEP_DAYS = 90;
/** 한 번에 셀 수 있는 상품 수 (요청 하나가 집계를 통째로 흔들지 못하게) */
const COUNT_MAX = 100;

const kstDay = (t: number) => new Date(t + KST).toISOString().slice(0, 10);

export function savedCounts(file = STATS_PATH): SavedCounts {
  try {
    const raw = JSON.parse(fs.readFileSync(file, 'utf8')) as unknown;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    return raw as SavedCounts;
  } catch {
    return {};
  }
}

/** 담긴 상품들을 그날 횟수에 더한다. 실패해도 화면은 계속 돌아가야 하므로 던지지 않는다 */
export function countSaves(ids: string[], at: number, file = STATS_PATH): void {
  const clean = [...new Set(ids.filter((id) => typeof id === 'string' && id.trim()))].slice(0, COUNT_MAX);
  if (clean.length === 0) return;

  try {
    const all = savedCounts(file);
    const day = kstDay(at);
    const row = { ...(all[day] ?? {}) };
    for (const id of clean) row[id] = (row[id] ?? 0) + 1;
    all[day] = row;

    // 오래된 날짜는 버린다
    const oldest = kstDay(at - KEEP_DAYS * DAY_MS);
    for (const d of Object.keys(all)) if (d < oldest) delete all[d];

    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(all));
    fs.renameSync(tmp, file);
  } catch {
    /* 집계를 못 쌓아도 사이트는 계속 돌아간다 */
  }
}

/** 많이 담긴 상품 순서 (운영 화면용) */
export function topSaved(file = STATS_PATH, limit = 50): { id: string; count: number }[] {
  const total = new Map<string, number>();
  for (const row of Object.values(savedCounts(file))) {
    for (const [id, n] of Object.entries(row)) total.set(id, (total.get(id) ?? 0) + n);
  }
  return [...total.entries()]
    .map(([id, count]) => ({ id, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}
