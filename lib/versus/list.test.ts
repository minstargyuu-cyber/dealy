import { describe, expect, it } from 'vitest';
import { getItem } from '@/lib/quiz';
import { getTerm } from '@/lib/terms/list';
import { getVersus, VERSUS, versusForItem } from './list';

describe('비교 페이지', () => {
  it('주소가 겹치지 않는다', () => {
    const slugs = VERSUS.map((v) => v.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('견주는 쪽이 둘 이상이고, 쪽마다 이름이 다르다', () => {
    for (const v of VERSUS) {
      expect(v.sides.length, `${v.slug} 는 견줄 쪽이 모자라다`).toBeGreaterThanOrEqual(2);
      const names = v.sides.map((s) => s.name);
      expect(new Set(names).size, `${v.slug} 에 같은 이름의 쪽이 있다`).toBe(names.length);
    }
  });

  it('이어 주는 품목이 실제로 있는 품목이다', () => {
    for (const v of VERSUS) {
      for (const side of v.sides) {
        expect(getItem(side.item), `${v.slug} → ${side.item} 품목이 없다`).toBeDefined();
      }
    }
  });

  it('함께 보는 낱말이 실제로 있는 낱말이다', () => {
    for (const v of VERSUS) {
      for (const slug of v.terms ?? []) {
        expect(getTerm(slug), `${v.slug} → ${slug} 낱말이 없다`).toBeDefined();
      }
    }
  });

  it('검색 결과에 쓸 제목과 설명이 길이 안에 있다', () => {
    for (const v of VERSUS) {
      expect(v.title.length, `${v.slug} 제목이 길다`).toBeLessThanOrEqual(45);
      expect(v.description.length, `${v.slug} 설명이 짧다`).toBeGreaterThanOrEqual(50);
      expect(v.description.length, `${v.slug} 설명이 길다`).toBeLessThanOrEqual(200);
    }
  });

  /**
   * 이 묶음의 존재 이유가 "결론을 말해 준다"는 것이다.
   * "상황에 따라 다릅니다"로 끝나면 /shop 91개와 다를 게 없다.
   */
  it('결론 한 줄이 누가 어느 쪽인지 말한다', () => {
    for (const v of VERSUS) {
      expect(v.verdict.length, `${v.slug} 결론이 짧다`).toBeGreaterThanOrEqual(25);
      const dodge = ['상황에 따라 다릅니다', '취향에 따라 다릅니다', '사람마다 다릅니다'];
      for (const word of dodge) {
        expect(v.verdict.includes(word), `${v.slug} 결론이 "${word}" 로 피해 간다`).toBe(false);
      }
      // 결론에는 적어도 한쪽 이름이 들어 있어야 한다
      const named = v.sides.some((s) => v.verdict.includes(s.name.split(' ')[0]));
      expect(named, `${v.slug} 결론에 어느 쪽인지가 없다`).toBe(true);
    }
  });

  it('한 쪽마다 읽을 만한 분량이 있다', () => {
    for (const v of VERSUS) {
      expect(v.body.length, `${v.slug} 문단이 적다`).toBeGreaterThanOrEqual(5);
      const chars = v.body.join('').length;
      expect(chars, `${v.slug} 본문이 ${chars}자뿐이다`).toBeGreaterThanOrEqual(800);
    }
  });

  /** 한쪽만 좋은 척하면 비교가 아니라 광고다 */
  it('쪽마다 좋은 점과 알고 살 점이 둘 다 있다', () => {
    for (const v of VERSUS) {
      for (const s of v.sides) {
        expect(s.pros.length, `${v.slug} / ${s.name} 좋은 점이 적다`).toBeGreaterThanOrEqual(2);
        expect(s.cons.length, `${v.slug} / ${s.name} 알고 살 점이 적다`).toBeGreaterThanOrEqual(2);
        expect(s.who.length, `${v.slug} / ${s.name} 누구에게 맞는지가 없다`).toBeGreaterThan(10);
      }
    }
  });

  it('표의 칸 수가 견주는 쪽 수와 맞는다', () => {
    for (const v of VERSUS) {
      for (const row of v.table ?? []) {
        expect(row.cells.length, `${v.slug} 의 "${row.label}" 줄`).toBe(v.sides.length);
      }
    }
  });

  /** 효능을 단정하는 말은 허위·과대광고가 된다 (docs/design/tone-and-manner.md) */
  it('효능을 단정하는 말을 쓰지 않는다', () => {
    const banned = ['좋아집니다', '좋아져요', '개선됩니다', '효과가 있습니다', '치료', '예방됩니다'];
    for (const v of VERSUS) {
      const all = [
        v.verdict,
        v.summary,
        v.description,
        ...v.body,
        ...(v.myth?.body ?? []),
        ...v.sides.flatMap((s) => [s.who, ...s.pros, ...s.cons]),
      ].join(' ');
      for (const word of banned) {
        expect(all.includes(word), `${v.slug} 에 "${word}" 가 있다`).toBe(false);
      }
    }
  });

  it('품목 안내에서 거꾸로 찾을 수 있다', () => {
    expect(versusForItem('vacuum').map((v) => v.slug)).toContain('vacuum-robot');
    expect(versusForItem('robotvacuum').map((v) => v.slug)).toContain('vacuum-robot');
    expect(versusForItem('humidifier').map((v) => v.slug)).toContain('humidifier-type');
    expect(versusForItem('없는품목')).toEqual([]);
  });

  it('근거로 든 주소는 https 이다', () => {
    for (const v of VERSUS) {
      for (const s of v.sources ?? []) {
        expect(s.url.startsWith('https://'), `${v.slug} 의 ${s.url}`).toBe(true);
      }
    }
  });

  it('주소로 찾을 수 있다', () => {
    expect(getVersus('serum-cream')?.pair).toBe('세럼 vs 크림');
    expect(getVersus('없는주소')).toBeUndefined();
  });
});
