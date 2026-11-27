import { describe, expect, it, vi } from 'vitest';
import { ALL_ITEMS, answersToQuery, getItem, parseAnswers, searchItems } from '@/lib/quiz';
import { TIP_KEYS, tipFor } from '@/lib/quiz/tips';
import { signRequest, signedDate } from '@/lib/coupang/sign';
import { filterProducts, rankProducts, type Product } from '@/lib/recommend/filter';
import { buildKeyword, buildReason, getPriceRange } from '@/lib/recommend/query';
import { FRESH_MS, recommend } from '@/lib/recommend/service';

const sun = getItem('suncream')!;
const sunAnswers = { skin: 'dry', finish: 'moist', type: 'any', where: 'daily', budget: 'mid' };

const p = (over: Partial<Product>): Product => ({
  id: 'x',
  name: '촉촉 선크림 50ml',
  price: 20000,
  image: 'i',
  url: 'https://link.coupang.com/a',
  isRocket: false,
  ...over,
});

describe('품목 데이터', () => {
  it('43개 품목, slug 유일', () => {
    expect(ALL_ITEMS).toHaveLength(43);
    expect(new Set(ALL_ITEMS.map((i) => i.slug)).size).toBe(43);
  });

  it('게이밍 키보드: 자석축을 고르면 자석축이 위로, 키캡만 파는 상품은 빠진다', () => {
    const kb = getItem('gamingkeyboard')!;
    const answers = { type: 'magnetic', size: 'tkl', conn: 'any', budget: 'mid' };
    const ranked = rankProducts(
      kb,
      answers,
      [
        p({ id: 'mem', name: '저소음 멤브레인 게이밍 키보드 풀배열', price: 50000 }),
        p({ id: 'cap', name: '게이밍 키보드 키캡세트 PBT', price: 50000 }),
        p({ id: 'mag', name: '래피드트리거 자석축 게이밍 키보드 텐키리스 87키', price: 70000 }),
      ],
      getPriceRange(kb, answers),
    );
    expect(ranked[0].id).toBe('mag');
    expect(ranked.map((r) => r.id)).not.toContain('cap');
  });

  it('선물: 고른 종류에 맞는 세트가 위로, 다른 종류는 아래로', () => {
    const gift = getItem('gift-parents')!;
    const answers = { kind: 'health', when: 'holiday', wrap: 'yes', budget: 'mid' };
    expect(buildKeyword(gift, answers)).toBe('홍삼 쇼핑백 선물세트');
    const ranked = rankProducts(
      gift,
      answers,
      [
        p({ id: 'fruit', name: '사과 선물세트 명절', price: 60000 }),
        p({ id: 'wrapOnly', name: '명절 선물 포장지 10장', price: 50000 }),
        p({ id: 'ginseng', name: '정관장 홍삼정 에브리타임 선물세트 쇼핑백', price: 70000 }),
      ],
      getPriceRange(gift, answers),
    );
    expect(ranked.map((r) => r.id)[0]).toBe('ginseng');
    expect(ranked.map((r) => r.id)).not.toContain('wrapOnly');
  });

  it('디퓨저: 차량용을 고르면 차량용 상품이 위로, 리필액만 파는 상품은 빠진다', () => {
    const df = getItem('diffuser')!;
    const answers = { space: 'car', scent: 'any', form: 'any', budget: 'mid' };
    const ranked = rankProducts(
      df,
      answers,
      [
        p({ id: 'living', name: '대용량 거실 디퓨저 500ml', price: 20000 }),
        p({ id: 'refill', name: '리드 디퓨저 리필액만 500ml', price: 15000 }),
        p({ id: 'car', name: '프리미엄 차량용 송풍구 방향제', price: 18000 }),
      ],
      getPriceRange(df, answers),
    );
    expect(ranked[0].id).toBe('car');
    expect(ranked.map((r) => r.id)).not.toContain('refill');
  });

  it('디퓨저: 차량용 충전기·청소기·가습기는 후보에서 빠진다', () => {
    const df = getItem('diffuser')!;
    for (const space of ['car', 'bath', 'living']) {
      const answers = { space, scent: 'any', form: 'any', budget: 'mid' };
      const ranked = rankProducts(
        df,
        answers,
        [
          p({ id: 'charger', name: '스톰차지 차량용 초고속 시거잭 충전기', price: 15000 }),
          p({ id: 'vac', name: '디안트 차량용 무선 청소기', price: 25000 }),
          p({ id: 'humid', name: 'SUNGOD 미니 가습기 500ml 미스트 차량용', price: 20000 }),
          p({ id: 'real', name: '차량용 송풍구 방향제 디퓨저', price: 12000 }),
        ],
        getPriceRange(df, answers),
      );
      expect(ranked.map((r) => r.id), space).toEqual(['real']);
    }
  });

  it.each(ALL_ITEMS.map((i) => [i.slug, i] as const))('%s: 질문 4~6개, 선택지 2~4개, 예산 질문 1개', (_s, item) => {
    expect(item.questions.length).toBeGreaterThanOrEqual(4);
    expect(item.questions.length).toBeLessThanOrEqual(6);
    for (const q of item.questions) {
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(q.options.length).toBeLessThanOrEqual(4);
      expect(new Set(q.options.map((o) => o.value)).size).toBe(q.options.length);
    }
    expect(new Set(item.questions.map((q) => q.id)).size).toBe(item.questions.length);
    const budget = item.questions.filter((q) => q.options.some((o) => o.priceRange));
    expect(budget).toHaveLength(1);
    expect(item.guide.body.length).toBeGreaterThan(0);
  });
});

describe('품목 검색', () => {
  it('이름 일부로 품목을 찾는다', () => {
    expect(searchItems('밥솥').map((i) => i.slug)).toEqual(['ricecooker']);
    expect(searchItems('선크림 추천').map((i) => i.slug)).toContain('suncream');
    expect(searchItems('ㅋ')).toEqual([]);
    expect(searchItems('자전거')).toEqual([]);
  });
});

describe('답변 설명 문구', () => {
  const reasons = new Set(
    ALL_ITEMS.flatMap((i) => i.questions.flatMap((q) => q.options.filter((o) => !o.priceRange).map((o) => o.reason))).filter(
      (r): r is string => Boolean(r),
    ),
  );
  it('조건이 있는 모든 답변에 설명이 있다', () => {
    expect([...reasons].filter((r) => !tipFor(r))).toEqual([]);
  });
  it('쓰이지 않는 설명이 없다', () => {
    expect(TIP_KEYS.filter((k) => !reasons.has(k))).toEqual([]);
  });
});

describe('parseAnswers', () => {
  it('정상 답변은 그대로', () => {
    expect(parseAnswers(sun, sunAnswers)).toEqual(sunAnswers);
  });
  it('조작된 값은 null', () => {
    expect(parseAnswers(sun, { ...sunAnswers, skin: 'xxx' })).toBeNull();
  });
  it('빠진 값은 null', () => {
    expect(parseAnswers(sun, { skin: 'dry' })).toBeNull();
  });
  it('배열로 들어온 값은 null', () => {
    expect(parseAnswers(sun, { ...sunAnswers, skin: ['dry', 'oily'] })).toBeNull();
  });
  it('주소 문자열은 질문 순서대로', () => {
    expect(answersToQuery(sun, sunAnswers)).toBe('skin=dry&finish=moist&type=any&where=daily&budget=mid');
  });
});

describe('검색어 조립', () => {
  it('중요한 조건부터 붙이고 품목 이름을 뒤에', () => {
    expect(buildKeyword(sun, sunAnswers)).toBe('건성 촉촉 선크림');
  });
  it('dropCount만큼 덜 중요한 조건을 뺀다', () => {
    expect(buildKeyword(sun, sunAnswers, 1)).toBe('건성 선크림');
    expect(buildKeyword(sun, sunAnswers, 9)).toBe('선크림');
  });
  it('예산 범위', () => {
    expect(getPriceRange(sun, sunAnswers)).toEqual([15000, 30000]);
  });
  it('이유 문장', () => {
    expect(buildReason(sun, sunAnswers)).toBe('건성 피부, 촉촉한 마무리, 1만 5천 원~3만 원 조건으로 찾았어요.');
  });
});

describe('걸러내기', () => {
  it('액세서리, 무관한 상품, 가격 0, 예산 밖, 중복을 제외', () => {
    const out = filterProducts(
      sun,
      [
        p({ id: '1' }),
        p({ id: '2', name: '선크림 파우치' }),
        p({ id: '3', name: '수분 토너' }),
        p({ id: '4', price: 0 }),
        p({ id: '5', price: 50000 }),
        p({ id: '1' }),
        p({ id: '6', name: '무기자차 썬 크림' }),
      ],
      [15000, 30000],
    );
    expect(out.map((x) => x.id)).toEqual(['1', '6']);
  });
  it('이름만 같은 중복 상품을 제외', () => {
    const out = filterProducts(sun, [p({ id: 'a' }), p({ id: 'b' })], null);
    expect(out.map((x) => x.id)).toEqual(['a']);
  });
});

describe('순서 정하기', () => {
  const air = getItem('airfryer')!;
  const airAnswers = { family: 'small', shape: 'basket', care: 'steel', budget: 'low' };
  const a = (id: string, name: string, over: Partial<Product> = {}) => p({ id, name, price: 50000, ...over });

  it('답변과 어긋나는 상품(대용량, 오븐형)은 제외', () => {
    const out = rankProducts(
      air,
      airAnswers,
      [
        a('1', '리빙웰 스텐 에어프라이어 대용량 16리터'),
        a('2', '코슬리 오븐형 에어프라이어'),
        a('3', '이놀 스텐 에어프라이어 2L 미니'),
      ],
      null,
    );
    expect(out.map((x) => x.id)).toEqual(['3']);
    expect(out[0].matched).toEqual(['1~2인 가구', '스테인리스 내부']);
  });

  it('조건에 많이 맞을수록 앞에, 로켓배송은 가산점', () => {
    const out = rankProducts(
      air,
      airAnswers,
      [
        a('plain', '가나 에어프라이어'),
        a('rocket', '다라 에어프라이어', { isRocket: true }),
        a('small', '마바 미니 에어프라이어'),
        a('both', '사아 미니 스텐 에어프라이어'),
      ],
      null,
    );
    expect(out.map((x) => x.id)).toEqual(['both', 'small', 'rocket', 'plain']);
  });

  it('다른 답변에 해당하는 상품은 뒤로', () => {
    const out = rankProducts(
      sun,
      sunAnswers,
      [p({ id: 'tone', name: '가나 톤업 선크림' }), p({ id: 'plain', name: '다라 선크림' }), p({ id: 'moist', name: '마바 수분 선크림' })],
      null,
    );
    expect(out.map((x) => x.id)).toEqual(['moist', 'plain', 'tone']);
  });

  it('광고성 이름은 뒤로', () => {
    const out = rankProducts(
      air,
      airAnswers,
      [a('spam', '[정품 100% 보장] 미니 에어프라이어'), a('ok', '가나 에어프라이어')],
      null,
    );
    expect(out.map((x) => x.id)).toEqual(['ok', 'spam']);
  });
});

describe('쿠팡 서명', () => {
  const now = new Date(Date.UTC(2026, 10, 17, 3, 4, 5));
  it('시각 형식', () => {
    expect(signedDate(now)).toBe('261117T030405Z');
  });
  it('헤더 형식과 결정성', () => {
    const a = signRequest('GET', '/v2/x?keyword=a&limit=10', 'AK', 'SK', now);
    expect(a).toMatch(
      /^CEA algorithm=HmacSHA256, access-key=AK, signed-date=261117T030405Z, signature=[0-9a-f]{64}$/,
    );
    expect(signRequest('GET', '/v2/x?keyword=a&limit=10', 'AK', 'SK', now)).toBe(a);
    expect(signRequest('GET', '/v2/x?keyword=b&limit=10', 'AK', 'SK', now)).not.toBe(a);
  });
});

describe('추천 서비스', () => {
  const three = ['1', '2', '3'].map((id) => p({ id, name: `촉촉 선크림 ${id}호` }));
  const setup = (search: (k: string) => Promise<Product[]>) => {
    let t = 1_000_000;
    const deps = { search: vi.fn(search), now: () => t, cache: new Map() };
    return { deps, advance: (ms: number) => (t += ms) };
  };

  it('1시간 안에는 다시 검색하지 않는다', async () => {
    const { deps, advance } = setup(async () => three);
    const first = await recommend(sun, sunAnswers, deps);
    expect(first.status).toBe('ok');
    expect(first.products).toHaveLength(3);
    advance(FRESH_MS - 1);
    await recommend(sun, sunAnswers, deps);
    expect(deps.search).toHaveBeenCalledTimes(4);
    advance(2);
    await recommend(sun, sunAnswers, deps);
    expect(deps.search).toHaveBeenCalledTimes(8);
  });

  it('조건을 모두 넣은 검색, 답 하나짜리 검색, 품목 기본 검색을 함께 본다', async () => {
    const { deps } = setup(async (k) => (k === '건성 촉촉 선크림' ? [p({ id: '1' })] : three));
    const r = await recommend(sun, sunAnswers, deps);
    expect(deps.search.mock.calls.map((c) => c[0])).toEqual(['건성 촉촉 선크림', '건성 선크림', '촉촉 선크림', '선크림']);
    expect(r.products.map((x) => x.id)).toEqual(['1', '2', '3']);
  });

  it('검색 하나만 실패하면 나머지 결과로 보여준다', async () => {
    const { deps } = setup(async (k) => {
      if (k === '건성 촉촉 선크림') throw new Error('429');
      return three;
    });
    const r = await recommend(sun, sunAnswers, deps);
    expect(r.status).toBe('ok');
    expect(r.products).toHaveLength(3);
  });

  it('예산 안에 핵심 조건 상품이 부족하면 예산을 넓힌다', async () => {
    const { deps } = setup(async () => [
      p({ id: 'in', name: '가나 선크림' }),
      p({ id: 'out', name: '다라 건성 선크림', price: 36000 }),
      p({ id: 'far', name: '마바 건성 선크림', price: 90000 }),
    ]);
    const r = await recommend(sun, sunAnswers, deps);
    expect(r.widened).toBe(true);
    expect(r.products.map((x) => x.id)).toEqual(['out', 'in']);
  });

  it('카테고리 베스트 상품도 후보로 합치고, 같은 조건이면 베스트를 먼저 보여 준다', async () => {
    const { deps } = setup(async () => [p({ id: 'plain', name: '촉촉 선크림 건성 50ml', isRocket: true })]);
    const r = await recommend(sun, sunAnswers, {
      ...deps,
      pool: () => [p({ id: 'best', name: '촉촉 선크림 건성용 대용량', isRocket: true, best: 4 }), p({ id: 'off', name: '수분 토너' })],
    });
    expect(r.products.map((x) => x.id)).toEqual(['best', 'plain']);
  });

  it('맞는 상품이 없으면 empty', async () => {
    const { deps } = setup(async () => [p({ id: '9', name: '수분 토너' })]);
    const r = await recommend(sun, sunAnswers, deps);
    expect(r.status).toBe('empty');
    expect(r.products).toEqual([]);
  });

  it('쿠팡이 거절하면 직전 결과를 보여준다', async () => {
    let fail = false;
    const { deps, advance } = setup(async () => {
      if (fail) throw new Error('429');
      return three;
    });
    await recommend(sun, sunAnswers, deps);
    fail = true;
    advance(FRESH_MS + 1);
    const r = await recommend(sun, sunAnswers, deps);
    expect(r.status).toBe('stale');
    expect(r.products).toHaveLength(3);
  });

  it('저장본을 아직 받지 않았으면 busy', async () => {
    const { deps } = setup(async () => []);
    const r = await recommend(sun, sunAnswers, deps);
    expect(r.status).toBe('busy');
  });

  it('가격 확인 시각은 저장본 중 가장 오래된 시각', async () => {
    const { deps } = setup(async (k) => Object.assign([...three], { checkedAt: k === '선크림' ? 500 : 900 }));
    const r = await recommend(sun, sunAnswers, deps);
    expect(r.checkedAt).toBe(500);
  });

  it('직전 결과도 없으면 busy', async () => {
    const { deps } = setup(async () => {
      throw new Error('429');
    });
    const r = await recommend(sun, sunAnswers, deps);
    expect(r.status).toBe('busy');
  });
});

describe('성별을 짐작한 선물', () => {
  it('바꾸기 안내는 서로를 가리키는 실제 품목이다', async () => {
    const { getItem } = await import('@/lib/quiz');
    for (const item of ALL_ITEMS.filter((i) => i.alt)) {
      const other = getItem(item.alt!.slug);
      expect(other, item.slug).toBeDefined();
      expect(other!.alt?.slug).toBe(item.slug);
    }
  });
});
