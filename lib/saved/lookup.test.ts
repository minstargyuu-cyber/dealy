import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { SnapFile } from '@/lib/coupang/snapshot';
import { lookupSaved, SAVED_LOOKUP_MAX } from './lookup';

const tmp: string[] = [];

function snapFile(entries: SnapFile['entries']): string {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'saved-')), 'snap.json');
  const data: SnapFile = { version: 1, calls: [], entries };
  fs.writeFileSync(file, JSON.stringify(data));
  tmp.push(file);
  return file;
}

const prod = (id: string, price: number, name = `상품 ${id}`) => ({
  id,
  name,
  price,
  image: 'i',
  url: 'u',
  isRocket: true,
});

afterEach(() => {
  for (const f of tmp.splice(0)) fs.rmSync(path.dirname(f), { recursive: true, force: true });
});

describe('담아둔 상품 조회', () => {
  it('저장본에 있는 상품의 지금 가격을 돌려준다', () => {
    const file = snapFile({ 선크림: { at: 1, products: [prod('a', 12_000)] } });
    expect(lookupSaved(['a'], file)).toEqual([{ id: 'a', price: 12_000, gone: false }]);
  });

  it('저장본에서 사라진 상품은 gone 이고 가격이 0이 아니라 없다', () => {
    const file = snapFile({ 선크림: { at: 1, products: [prod('a', 12_000)] } });
    const [hit] = lookupSaved(['사라진것'], file);
    expect(hit.gone).toBe(true);
    expect(hit.price).toBeUndefined();
  });

  it('같은 상품이 여러 검색어에 있어도 하나만 돌려준다', () => {
    const file = snapFile({
      선크림: { at: 1, products: [prod('a', 12_000)] },
      '수분 선크림': { at: 1, products: [prod('a', 12_000)] },
    });
    expect(lookupSaved(['a'], file)).toHaveLength(1);
  });

  it('한 번에 보는 개수에 상한이 있다', () => {
    const file = snapFile({ 선크림: { at: 1, products: [prod('a', 12_000)] } });
    const many = Array.from({ length: SAVED_LOOKUP_MAX + 50 }, (_, i) => `p${i}`);
    expect(lookupSaved(many, file)).toHaveLength(SAVED_LOOKUP_MAX);
  });

  it('id 가 아닌 값이 섞여 와도 터지지 않는다', () => {
    const file = snapFile({ 선크림: { at: 1, products: [prod('a', 12_000)] } });
    expect(() => lookupSaved(['', 'a'], file)).not.toThrow();
    expect(lookupSaved(['', 'a'], file).map((r) => r.id)).toEqual(['a']);
  });

  it('저장본 파일이 없으면 모두 gone 으로 본다', () => {
    const [hit] = lookupSaved(['a'], path.join(os.tmpdir(), '없는파일-xyz.json'));
    expect(hit.gone).toBe(true);
  });
});

describe('가격 기록이 붙을 때', () => {
  it('지금 가격이 기록 최저보다 높으면 최저가라고 하지 않는다', () => {
    const file = snapFile({ 음료: { at: 1, products: [prod('a', 19_360)] } });
    const hist = path.join(path.dirname(file), 'hist.json');
    const day = (n: number) => new Date(Date.now() - n * 86_400_000 + 9 * 3_600_000).toISOString().slice(0, 10);
    fs.writeFileSync(hist, JSON.stringify({ a: { name: '상품 a', points: [[day(3), 18_700], [day(0), 18_700]] } }));
    const [hit] = lookupSaved(['a'], file, hist);
    expect(hit.low).toBe(18_700);
    expect(hit.isLowest).toBe(false);
    expect(hit.spanLabel).toBeTruthy();
  });

  it('지금 가격이 기록 최저와 같으면 최저가로 본다', () => {
    const file = snapFile({ 음료: { at: 1, products: [prod('a', 18_700)] } });
    const hist = path.join(path.dirname(file), 'hist.json');
    const day = (n: number) => new Date(Date.now() - n * 86_400_000 + 9 * 3_600_000).toISOString().slice(0, 10);
    fs.writeFileSync(hist, JSON.stringify({ a: { name: '상품 a', points: [[day(3), 20_000], [day(0), 18_700]] } }));
    expect(lookupSaved(['a'], file, hist)[0].isLowest).toBe(true);
  });
});
