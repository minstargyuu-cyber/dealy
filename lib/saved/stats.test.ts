import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { countSaves, savedCounts, topSaved } from './stats';

const dirs: string[] = [];

function tmpFile(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stats-'));
  dirs.push(dir);
  return path.join(dir, 'stats.json');
}

const KST = 9 * 60 * 60 * 1000;
/** 한국 시각으로 그 날짜 낮 1시 */
const noon = (day: string) => new Date(`${day}T04:00:00.000Z`).getTime();

afterEach(() => {
  for (const d of dirs.splice(0)) fs.rmSync(d, { recursive: true, force: true });
});

describe('담긴 횟수 집계', () => {
  it('날짜별 상품별로 횟수를 센다', () => {
    const file = tmpFile();
    countSaves(['a', 'b'], noon('2026-11-28'), file);
    expect(savedCounts(file)['2026-11-28']).toEqual({ a: 1, b: 1 });
  });

  it('같은 날 다시 담으면 횟수가 올라간다', () => {
    const file = tmpFile();
    countSaves(['a'], noon('2026-11-28'), file);
    countSaves(['a'], noon('2026-11-28'), file);
    expect(savedCounts(file)['2026-11-28'].a).toBe(2);
  });

  it('날짜는 한국 시각으로 센다', () => {
    const file = tmpFile();
    // 세계 표준시로는 11-27 16시지만 한국은 11-28 새벽 1시다
    countSaves(['a'], Date.parse('2026-11-27T16:00:00.000Z'), file);
    expect(Object.keys(savedCounts(file))).toEqual(['2026-11-28']);
  });

  it('파일이 없으면 빈 집계로 시작한다', () => {
    expect(savedCounts(path.join(os.tmpdir(), '없는집계-xyz.json'))).toEqual({});
  });

  it('깨진 파일이면 빈 집계로 보고 터지지 않는다', () => {
    const file = tmpFile();
    fs.writeFileSync(file, '{깨진');
    expect(savedCounts(file)).toEqual({});
    expect(() => countSaves(['a'], Date.now(), file)).not.toThrow();
  });

  it('90일보다 오래된 날짜는 버린다', () => {
    const file = tmpFile();
    const old = Date.now() - 100 * 24 * 60 * 60 * 1000;
    countSaves(['a'], old, file);
    countSaves(['b'], Date.now(), file);
    const all = savedCounts(file);
    expect(Object.values(all).flatMap((d) => Object.keys(d))).toEqual(['b']);
  });

  it('개인을 알 수 있는 값은 저장하지 않는다', () => {
    const file = tmpFile();
    countSaves(['a'], noon('2026-11-28'), file);
    const raw = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, Record<string, number>>;
    // 날짜 → 상품 id → 숫자, 이 세 가지 말고는 아무것도 없다
    for (const [day, row] of Object.entries(raw)) {
      expect(day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const v of Object.values(row)) expect(typeof v).toBe('number');
    }
  });

  it('많이 담긴 상품을 순서대로 준다', () => {
    const file = tmpFile();
    countSaves(['a', 'b'], noon('2026-11-28'), file);
    countSaves(['a'], noon('2026-11-28'), file);
    expect(topSaved(file)[0]).toEqual({ id: 'a', count: 2 });
  });

  it('빈 목록을 보내면 파일을 만들지 않는다', () => {
    const file = tmpFile();
    countSaves([], Date.now(), file);
    expect(fs.existsSync(file)).toBe(false);
  });

  void KST;
});
