import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Product } from '@/lib/recommend/filter';
import { lastDailyKst, refreshOrder, refreshSnapshot } from './refresh';
import { bestPool, goldboxList, isLaunchPreorder, preorderList, trendingList, readSnapshot, searchStored, snapshotSearch, writeSnapshot } from './snapshot';

const HOUR = 60 * 60 * 1000;
const prod = (id: string, name: string, price = 10000): Product => ({
  id,
  name,
  price,
  image: 'https://example.com/a.jpg',
  url: 'https://link.coupang.com/a/' + id,
  isRocket: true,
});

let dir: string;
let file: string;
beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'snap-'));
  file = path.join(dir, 'snap.json');
});
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

const seeds = [
  { keyword: '건성 선크림', weight: 1 },
  { keyword: '선크림', weight: 2 },
  { keyword: '에스트라 선크림', weight: 3 },
];

describe('저장본 읽기', () => {
  it('받아 둔 검색어는 상품과 확인 시각을, 없는 검색어는 빈 목록을 준다', async () => {
    writeSnapshot({ version: 1, calls: [], entries: { 선크림: { at: 123, products: [prod('1', '수분 선크림')], landingUrl: 'L' } } }, file);
    const hit = await snapshotSearch(' 선크림 ', file);
    expect(hit.map((p) => p.id)).toEqual(['1']);
    expect(hit.checkedAt).toBe(123);
    expect(hit.landingUrl).toBe('L');
    const miss = await snapshotSearch('세럼', file);
    expect(miss).toEqual([]);
    expect(miss.checkedAt).toBeUndefined();
  });

  it('저장본이 있으면 쿠팡 열쇠가 없어도 예시 상품으로 바꿔치지 않는다', async () => {
    // 2026-12-28 배포에서 터진 것. 예전 조건은 "열쇠가 없으면 예시 상품"이었는데,
    // 배포한 사이트에는 열쇠를 넣지 않는다 (저장본이 빌드에 묶여 있고 받아 오는 일은
    // GitHub Actions 가 한다). 그래서 진짜 저장본을 두고 가짜를 내놓아 추천 결과가
    // 빈 화면이 됐다. 예시 상품은 보여 줄 것이 아무것도 없을 때만 쓴다.
    const access = process.env.COUPANG_ACCESS_KEY;
    const secret = process.env.COUPANG_SECRET_KEY;
    delete process.env.COUPANG_ACCESS_KEY;
    delete process.env.COUPANG_SECRET_KEY;
    try {
      writeSnapshot({ version: 1, calls: [], entries: { 선크림: { at: 1, products: [prod('real', '진짜 선크림')] } } }, file);
      const hit = await snapshotSearch('선크림', file);
      expect(hit.map((p) => p.id)).toEqual(['real']);
      expect(hit.some((p) => p.name.includes('예시'))).toBe(false);
    } finally {
      if (access !== undefined) process.env.COUPANG_ACCESS_KEY = access;
      if (secret !== undefined) process.env.COUPANG_SECRET_KEY = secret;
    }
  });

  it('직접 검색은 저장된 상품 전체에서 이름으로 찾는다', async () => {
    writeSnapshot(
      {
        version: 1,
        calls: [],
        entries: {
          a: { at: 5, products: [prod('1', '라네즈 워터뱅크 선크림'), prod('2', '설화수 크림')] },
          b: { at: 3, products: [prod('1', '라네즈 워터뱅크 선크림'), prod('3', '라네즈 크림스킨')] },
        },
      },
      file,
    );
    const got = await searchStored('라네즈 선크림', file);
    expect(got.map((p) => p.id)).toEqual(['1']);
    expect((await searchStored('라네즈', file)).map((p) => p.id)).toEqual(['1', '3']);
  });

  it('파일이 없으면 비어 있는 저장본', () => {
    expect(readSnapshot(path.join(dir, 'none.json')).entries).toEqual({});
  });
});

describe('가격 확인 시각 표시', () => {
  it('오늘이면 시각만, 아니면 날짜를 붙인다', async () => {
    const { formatKoreanTime } = await import('@/lib/site');
    const now = Date.parse('2026-11-17T09:00:00Z'); // 한국 18:00
    expect(formatKoreanTime(Date.parse('2026-11-17T05:57:00Z'), now)).toBe('오후 2:57');
    expect(formatKoreanTime(Date.parse('2026-11-16T05:57:00Z'), now)).toBe('11월 16일 오후 2:57');
  });
});

describe('저장본 갱신', () => {
  it('없는 것(중요한 것부터) → 오래된 것 순서로 받고, 한 시간 안에 받은 것은 건너뛴다', () => {
    const now = 100 * HOUR;
    expect(refreshOrder(seeds, {}, now)).toEqual(['에스트라 선크림', '선크림', '건성 선크림']);
    const entries = { '에스트라 선크림': { at: now - 10 * HOUR }, 선크림: { at: now - 30 * 60 * 1000 } };
    expect(refreshOrder(seeds, entries, now)).toEqual(['건성 선크림', '에스트라 선크림']);
  });

  it('이번 실행 횟수와 한 시간 한도를 넘지 않는다', async () => {
    let t = 100 * HOUR;
    const search = vi.fn(async (k: string) => [prod(k, k)]);
    const run = () => refreshSnapshot({ seeds, search, perRun: 2, perHour: 3, now: () => t, file });

    const first = await run();
    expect(first.fetched).toEqual(['에스트라 선크림', '선크림']);
    expect(first.missing).toBe(1);

    t += 10 * 60 * 1000;
    const second = await run();
    expect(second.fetched).toEqual(['건성 선크림']); // 한 시간에 3번까지
    expect(search).toHaveBeenCalledTimes(3);

    t += 10 * 60 * 1000;
    expect((await run()).stopped).toBe('hour-limit');
    expect(search).toHaveBeenCalledTimes(3);
    expect(readSnapshot(file).entries['선크림'].products[0].id).toBe('선크림');
  });

  it('쿠팡이 한도 초과를 알려 오면 바로 멈추고, 그 시각까지는 부르지 않는다', async () => {
    let t = 100 * HOUR;
    let blocked = 0;
    let once = true;
    const search = vi.fn(async (k: string) => {
      if (k === '선크림' && once) {
        once = false;
        blocked = t + 20 * HOUR;
        throw new Error('403');
      }
      return [prod(k, k)];
    });
    const opt = { seeds, search, blockedUntil: () => blocked, perRun: 5, perHour: 10, now: () => t, file };
    const r = await refreshSnapshot(opt);
    expect(r.fetched).toEqual(['에스트라 선크림']);
    expect(r.stopped).toBe('blocked');
    expect(search).toHaveBeenCalledTimes(2);

    // 서버가 다시 켜져 메모리의 기록이 사라져도 파일에 남은 시각을 지킨다
    blocked = 0;
    t += 2 * HOUR;
    expect((await refreshSnapshot(opt)).stopped).toBe('blocked');
    expect(search).toHaveBeenCalledTimes(2);
    t += 20 * HOUR;
    expect((await refreshSnapshot(opt)).fetched.length).toBeGreaterThan(0);
  });
});

describe('카테고리 베스트와 골드박스', () => {
  const special = [
    { keyword: 'best:1016', weight: 10, minAgeMs: 24 * HOUR },
    { keyword: 'goldbox', weight: 9, minAgeMs: 6 * HOUR, dailyAtKstMin: 7 * 60 + 30 },
    { keyword: '노트북', weight: 2 },
  ];

  it('처음엔 베스트 → 특가 → 검색어 순서로 받는다', () => {
    expect(refreshOrder(special, {}, 100 * HOUR)).toEqual(['best:1016', 'goldbox', '노트북']);
  });

  it('새 검색어가 많아도 하루 지난 베스트·특가를 먼저 다시 받는다 (11/19에 멈췄던 문제)', () => {
    const now = Date.parse('2026-11-22T11:00:00Z');
    const old = { 'best:1016': { at: now - 72 * HOUR }, goldbox: { at: now - 72 * HOUR } };
    const order = refreshOrder([...special, { keyword: '새 검색어', weight: 6 }], old, now);
    expect(order.slice(0, 2)).toEqual(['best:1016', 'goldbox']);
  });

  it('베스트는 하루에 한 번, 특가는 매일 7시 30분이 지나면 다시 받는다', () => {
    const now = Date.parse('2026-11-19T00:00:00Z'); // 한국 오전 9시
    expect(lastDailyKst(now, 450)).toBe(Date.parse('2026-11-18T22:30:00Z')); // 오늘 7시 30분
    const fresh = {
      'best:1016': { at: now - 2 * HOUR },
      goldbox: { at: Date.parse('2026-11-18T22:40:00Z') }, // 오늘 7시 40분에 받음
      노트북: { at: now - 2 * HOUR },
    };
    expect(refreshOrder(special, fresh, now)).toEqual(['노트북']);
    const yesterday = { ...fresh, goldbox: { at: Date.parse('2026-11-18T03:00:00Z') } }; // 어제 낮에 받음
    expect(refreshOrder(special, yesterday, now)).toContain('goldbox');
  });

  it('분류의 베스트 목록들을 합쳐 후보로 쓰고, 특가 목록을 읽는다', () => {
    writeSnapshot(
      {
        version: 1,
        calls: [],
        entries: {
          'best:1016': { at: 7, products: [prod('a', '그램 노트북')] },
          'best:1013': { at: 5, products: [prod('b', '에어프라이어')] },
          goldbox: { at: 9, products: [prod('g', '특가 상품')] },
        },
      },
      file,
    );
    const pool = bestPool([1016, 1013, 9999], file);
    expect(pool.map((p) => p.id)).toEqual(['a', 'b']);
    expect(pool.checkedAt).toBe(5);
    expect(goldboxList(file).map((p) => p.id)).toEqual(['g']);
    expect(bestPool([9999], file).checkedAt).toBeUndefined();
  });
});

describe('신제품 사전 예약', () => {
  it('삼성·애플 본체 사전 예약만 고르고 액세서리·싼 상품·다른 브랜드는 거른다', () => {
    expect(isLaunchPreorder({ name: '[사전예약] 삼성전자 갤럭시 S27 울트라 512GB', price: 1_700_000 })).toBe(true);
    expect(isLaunchPreorder({ name: 'Apple 아이폰 18 Pro 사전 예약', price: 1_550_000 })).toBe(true);
    expect(isLaunchPreorder({ name: '갤럭시 S27 사전예약 정품 케이스', price: 29_000 })).toBe(false);
    expect(isLaunchPreorder({ name: '아이폰 18 사전예약 강화유리 필름', price: 250_000 })).toBe(false);
    expect(isLaunchPreorder({ name: '샤오미 신제품 사전예약 스마트폰', price: 600_000 })).toBe(false);
    expect(isLaunchPreorder({ name: '삼성전자 갤럭시 S26 자급제', price: 1_200_000 })).toBe(false);
  });

  it('받아 둔 모든 목록에서 찾아 비싼 순으로, 없으면 빈 목록', () => {
    writeSnapshot({ version: 1, calls: [], entries: {} }, file);
    expect(preorderList(file)).toHaveLength(0);
    writeSnapshot(
      {
        version: 1,
        calls: [],
        entries: {
          goldbox: { at: 10, products: [prod('a', '[사전예약] 갤럭시 Z 폴드8', 2_300_000), prod('x', '크리넥스 화장지')] },
          '노트북': { at: 20, products: [prod('b', '애플 맥북 에어 M5 사전예약', 1_590_000), prod('a', '[사전예약] 갤럭시 Z 폴드8', 2_300_000)] },
        },
      },
      file,
    );
    const list = preorderList(file);
    expect(list.map((p) => p.id)).toEqual(['a', 'b']);
    expect(list.checkedAt).toBe(20);
  });
});

describe('지금 많이 찾는 상품', () => {
  it('카테고리 베스트를 순위대로 번갈아 섞고 개수를 지킨다', () => {
    writeSnapshot(
      {
        version: 1,
        calls: [],
        entries: {
          'best:1010': { at: 5, products: [prod('b1', '로션'), prod('b2', '립밤'), prod('b3', '클렌징폼')] },
          'best:1016': { at: 7, products: [prod('d1', '마우스'), prod('d2', '충전기')] },
        },
      },
      file,
    );
    const list = trendingList([1010, 1016, 9999], 4, file);
    expect(list.map((p) => p.id)).toEqual(['b1', 'd1', 'b2', 'd2']);
    expect(list.checkedAt).toBe(5);
  });
});

describe('카테고리 베스트 번호', () => {
  it('건강·선물 베스트 후보에 식품·유아 목록을 쓰지 않는다', async () => {
    const { CATEGORY_BEST, seedKeywords } = await import('./keywords');
    expect(CATEGORY_BEST.health).toEqual([]);
    for (const bad of [1012, 1014, 1024]) expect(CATEGORY_BEST.gift).not.toContain(bad);
    // 1012(신선식품)는 장보기 페이지용으로만 받고, 1014·1024는 받지 않는다
    const keys = seedKeywords().map((s) => s.keyword);
    for (const bad of [1014, 1024]) expect(keys).not.toContain(`best:${bad}`);
  });
});

describe('한도 초과 대응 (17회 → 막히면 10회 → 또 막히면 멈춤)', () => {
  const many = Array.from({ length: 40 }, (_, i) => ({ keyword: `검색어${i}`, weight: 1 }));

  it('처음 막히면 한 시간 한도를 10으로 낮추고, 두 번째로 막히면 아예 멈춘다', async () => {
    let t = 100 * HOUR;
    let blockedUntil = 0;
    let failNext = false;
    const search = vi.fn(async (k: string) => {
      if (failNext) {
        failNext = false;
        blockedUntil = t + 2 * HOUR;
        throw new Error('limit');
      }
      return [prod(k, k)];
    });
    const run = () => refreshSnapshot({ seeds: many, search, blockedUntil: () => blockedUntil, perRun: 17, perHour: 17, now: () => t, file });

    expect((await run()).fetched).toHaveLength(17);

    // 다음 시간, 첫 호출에서 막힘
    t += 2 * HOUR;
    failNext = true;
    const blocked = await run();
    expect(blocked.stopped).toBe('blocked');
    expect(readSnapshot(file).cap).toBe(10);

    // 차단이 풀린 뒤에는 한 시간에 10번까지만
    t += 3 * HOUR;
    expect((await run()).fetched).toHaveLength(10);

    // 또 막히면 멈추고, 그 뒤로는 부르지 않는다
    t += 2 * HOUR;
    failNext = true;
    await run();
    expect(readSnapshot(file).halted).toBe(true);
    t += 30 * HOUR;
    const calls = search.mock.calls.length;
    expect((await run()).stopped).toBe('halted');
    expect(search.mock.calls.length).toBe(calls);
  });
});
