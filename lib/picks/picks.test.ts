import { beforeEach, describe, expect, it } from 'vitest';
import { getItem } from '@/lib/quiz';
import type { Product } from '@/lib/recommend/filter';
import { findVerified } from './find';
import { ALL_PICKS, copyFor, picksFor, rankPicks } from './index';

const cream = getItem('cream')!;
const airfryer = getItem('airfryer')!;

const product = (id: string, name: string, price: number, isRocket = true): Product => ({
  id,
  name,
  price,
  image: 'https://example.com/a.jpg',
  url: 'https://link.coupang.com/a/' + id,
  isRocket,
});

describe('검증 상품 자료', () => {
  it('id가 겹치지 않는다', () => {
    expect(new Set(ALL_PICKS.map((p) => p.id)).size).toBe(ALL_PICKS.length);
  });

  it.each(ALL_PICKS.map((p) => [p.id, p] as const))('%s: 품목의 질문·답과 맞는다', (_, pick) => {
    const item = getItem(pick.item);
    expect(item, `품목 ${pick.item}`).toBeTruthy();
    const valid = (map: Record<string, string[] | Record<string, string>> | undefined) => {
      for (const [qid, values] of Object.entries(map ?? {})) {
        const q = item!.questions.find((x) => x.id === qid);
        expect(q, `${pick.id}: 질문 ${qid}`).toBeTruthy();
        const list = Array.isArray(values) ? values : Object.keys(values);
        for (const v of list) {
          expect(q!.options.some((o) => o.value === v), `${pick.id}: ${qid}=${v}`).toBe(true);
        }
      }
    };
    valid(pick.fits);
    valid(pick.avoid);
    valid(pick.pitch);
    valid(pick.warn);
    expect(pick.must.length).toBeGreaterThan(1);
    expect(pick.facts.length).toBeGreaterThan(1);
    expect(pick.caution.length).toBeGreaterThan(0);
    expect(pick.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(pick.source.url).toMatch(/^https:\/\//);
  });

  it.each(ALL_PICKS.map((p) => [p.id, p] as const))('%s: 잘 맞는 답에는 설명 문구가 있다', (_, pick) => {
    for (const [qid, values] of Object.entries(pick.fits)) {
      for (const v of values) expect(pick.pitch[qid]?.[v], `${pick.id}: ${qid}=${v}`).toBeTruthy();
    }
  });

  it('효능을 단정하는 표현을 쓰지 않는다', () => {
    const banned = ['치료', '완치', '없애', '제거', '개선해', '100%', '보장', '즉시'];
    for (const pick of ALL_PICKS) {
      const text = JSON.stringify([pick.facts, pick.pitch, pick.warn, pick.caution, pick.voices]);
      for (const word of banned) expect(text.includes(word), `${pick.id}: ${word}`).toBe(false);
    }
  });
});

describe('검증 상품 고르기', () => {
  it('보습·건성·젤 제형이면 일리윤 히알루론이 1순위', () => {
    const ranked = rankPicks(cream, { concern: 'moisture', skin: 'dry', texture: 'gel', budget: 'low' });
    expect(ranked[0].id).toBe('illiyoon-hyaluron');
  });

  it('지성·젤 제형이면 라네즈 젤 크림이 1순위', () => {
    const ranked = rankPicks(cream, { concern: 'moisture', skin: 'oily', texture: 'gel', budget: 'mid' });
    expect(ranked[0].id).toBe('laneige-gel');
  });

  it('탄력을 고르면 탄력 크림만 나온다', () => {
    const ranked = rankPicks(cream, { concern: 'firm', skin: 'dry', texture: 'rich', budget: 'high' });
    expect(ranked.map((p) => p.id)).toEqual(['sulwhasoo-firming']);
  });

  it('맞는 검증 상품이 없는 고민이면 비어 있다', () => {
    expect(rankPicks(cream, { concern: 'tone', skin: 'dry', texture: 'any', budget: 'mid' })).toEqual([]);
  });

  it('피해야 하는 답을 고르면 제외한다', () => {
    const ranked = rankPicks(airfryer, { family: 'mid', shape: 'basket', care: 'steel', budget: 'low' });
    expect(ranked).toEqual([]);
    const oven = rankPicks(airfryer, { family: 'large', shape: 'oven', care: 'any', budget: 'mid' });
    expect(oven).toEqual([]);
  });

  it('선크림: 순한 무기자차를 원하면 유기자차는 빼고 무기자차가 1순위', () => {
    const ranked = rankPicks(getItem('suncream')!, { skin: 'sensitive', finish: 'moist', type: 'mineral', budget: 'mid' });
    expect(ranked[0].id).toBe('aestura-uv-barrier');
    expect(ranked.map((p) => p.id)).not.toContain('laneige-uv-barrier');
  });

  it('선크림: 톤업을 원하면 톤업 선크림이 1순위', () => {
    const ranked = rankPicks(getItem('suncream')!, { skin: 'combo', finish: 'toneup', type: 'any', budget: 'mid' });
    expect(ranked[0].id).toBe('aestura-uv-redcalm-toneup');
  });

  it('세럼: 고민마다 맞는 세럼이 1순위', () => {
    const serum = getItem('serum')!;
    const top = (concern: string, skin: string) => rankPicks(serum, { concern, skin, texture: 'any', budget: 'mid' })[0]?.id;
    expect(top('wrinkle', 'combo')).toBe('iope-retinol-bounce');
    expect(top('tone', 'oily')).toBe('innisfree-vitac-serum');
    expect(top('calm', 'sensitive')).toBe('aestura-acica-serum');
    expect(top('moisture', 'sensitive')).toBe('laneige-waterbank-serum');
  });

  it('클렌저: 종류가 다르면 권하지 않고, 개운한 세안을 원하면 순한 폼은 뺀다', () => {
    const cleanser = getItem('cleanser')!;
    const ranked = rankPicks(cleanser, { type: 'foam', skin: 'oily', feel: 'deep', budget: 'low' });
    expect(ranked[0].id).toBe('innisfree-volcanic-foam');
    expect(ranked.map((p) => p.id)).not.toContain('aestura-gentle-foaming');
    expect(rankPicks(cleanser, { type: 'balm', skin: 'oily', feel: 'any', budget: 'mid' }).map((p) => p.item)).toEqual(['cleanser']);
    // 예민한 피부에 맞는 오일은 없어, 향료 주의를 단 오일만 남는다
    const oil = { type: 'oil', skin: 'sensitive', feel: 'any', budget: 'mid' };
    const oils = rankPicks(cleanser, oil);
    expect(oils.map((p) => p.id)).toEqual(['innisfree-appleseed-oil']);
    expect(copyFor(cleanser, oil, oils[0]).cautions[0]).toContain('향료');
  });

  it('가족 수에 맞는 용량을 고른다', () => {
    const pick = (family: string) =>
      rankPicks(airfryer, { family, shape: 'basket', care: 'any', budget: 'mid' })[0]?.id;
    expect(pick('small')).toBe('cuchen-3l');
    expect(pick('mid')).toBe('cuchen-5l');
    expect(pick('large')).toBe('cuckoo-8l');
  });
});

describe('설득 문구', () => {
  it('고른 답에 맞는 이유와 주의를 만든다', () => {
    const pick = picksFor('cream').find((p) => p.id === 'illiyoon-hyaluron')!;
    const copy = copyFor(cream, { concern: 'moisture', skin: 'dry', texture: 'gel', budget: 'low' }, pick);
    expect(copy.reasons.map((r) => r.answer)).toEqual(['하루 종일 촉촉하게', '당기고 건조해요', '가볍고 산뜻한 젤 타입']);
    expect(copy.cautions).toEqual(pick.caution);
  });

  it('식기세척기를 원하면 확인하지 못했다고 알린다', () => {
    const pick = picksFor('airfryer').find((p) => p.id === 'cuchen-5l')!;
    const copy = copyFor(airfryer, { family: 'mid', shape: 'basket', care: 'easy', budget: 'low' }, pick);
    expect(copy.cautions[0]).toContain('확인하지 못했어요');
  });
});

describe('쿠팡에서 검증 상품 찾기', () => {
  const answers = { concern: 'moisture', skin: 'dry', texture: 'gel', budget: 'low' };
  // 검색 결과 재사용 저장소가 테스트 사이에 섞이지 않게 비운다
  beforeEach(() => ((globalThis as Record<string, unknown>).__popularCache as Map<string, unknown>)?.clear());

  it('이름이 맞고 예산 안인 상품을 로켓·낮은 가격 순으로 고른다', async () => {
    const search = async (k: string) =>
      k.includes('일리윤')
        ? [
            product('1', '닥터지 블랙 스네일 크림', 9000),
            product('2', '일리윤 히알루론 모이스춰 수분크림', 15750),
            product('2', '일리윤 히알루론 모이스춰 수분크림', 8190),
            // 쿠팡은 옵션이 다른 상품을 같은 번호로 주기도 한다
            product('2', '일리윤 히알루론 모이스춰 수분크림', 30050),
            product('5', '일리윤 히알루론 모이스춰 수분크림 1개', 7000, false),
          ]
        : [];
    const got = await findVerified(cream, answers, search);
    expect(got?.pick.id).toBe('illiyoon-hyaluron');
    expect(got?.product.price).toBe(8190);
    expect(got?.copy.reasons.length).toBe(3);
  });

  it('이름이 정확히 맞는 상품이 없으면 권하지 않는다', async () => {
    const search = async () => [product('9', '일리윤 세라마이드 아토 로션', 12000), product('8', '수분크림 대용량', 9000)];
    expect(await findVerified(cream, { ...answers, skin: 'combo' }, search)).toBeNull();
  });

  it('예산을 벗어나면 권하지 않는다', async () => {
    const search = async () => [product('7', '일리윤 히알루론 모이스춰 수분크림 3개 묶음', 45000)];
    expect(await findVerified(cream, { ...answers, texture: 'any' }, search)).toBeNull();
  });
});
