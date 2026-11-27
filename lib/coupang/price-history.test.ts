import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { priceHistory, recordPrices } from './price-history';

const HOUR = 3_600_000;
const kst = (iso: string) => Date.parse(iso + '+09:00');
let dir: string;
let file: string;
beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ph-'));
  file = path.join(dir, 'h.json');
});
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

describe('가격 기록', () => {
  it('하루에 한 점씩 남기고, 같은 날 값이 바뀌면 그날 값을 고친다', () => {
    recordPrices([{ id: 'a', name: 'A', price: 10000 }], kst('2026-11-21T09:00:00'), file);
    recordPrices([{ id: 'a', name: 'A', price: 9500 }], kst('2026-11-21T15:00:00'), file);
    recordPrices([{ id: 'a', name: 'A', price: 9800 }], kst('2026-11-22T09:00:00'), file);
    expect(priceHistory('a', file)?.points).toEqual([
      ['2026-11-21', 9500],
      ['2026-11-22', 9800],
    ]);
  });

  it('가격이 0이거나 없는 상품은 남기지 않는다', () => {
    recordPrices([{ id: 'b', name: 'B', price: 0 }], 1000 * HOUR, file);
    expect(priceHistory('b', file)).toBeUndefined();
  });

  it('상품마다 최근 180일까지만 남긴다', () => {
    let t = kst('2026-01-01T10:00:00');
    for (let i = 0; i < 200; i++, t += 24 * HOUR) recordPrices([{ id: 'c', name: 'C', price: 1000 + i }], t, file);
    const h = priceHistory('c', file)!;
    expect(h.points).toHaveLength(180);
    expect(h.points.at(-1)?.[1]).toBe(1199);
  });
});

describe('최근 3달 가격 요약', () => {
  it('90일 안의 기록만 쓰고 최저·최고·오늘 가격을 낸다', async () => {
    const { priceSummary } = await import('./price-history');
    const track = { name: 'D', points: [['2026-07-01', 5000], ['2026-09-10', 9000], ['2026-10-01', 8000], ['2026-11-21', 7000]] as [string, number][] };
    const s = priceSummary(track, kst('2026-11-21T12:00:00'));
    expect(s?.points.map((p) => p[0])).toEqual(['2026-09-10', '2026-10-01', '2026-11-21']);
    expect([s?.lo, s?.hi, s?.now]).toEqual([7000, 9000, 7000]);
    expect(s?.isLowest).toBe(true);
  });
  it('기록이 없으면 undefined', async () => {
    const { priceSummary } = await import('./price-history');
    expect(priceSummary(undefined, Date.now())).toBeUndefined();
  });
});
