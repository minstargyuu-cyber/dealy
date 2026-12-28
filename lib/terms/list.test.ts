import { describe, expect, it } from 'vitest';
import { getItem } from '@/lib/quiz';
import { getTerm, TERMS, termsForItem } from './list';

describe('용어 사전', () => {
  it('주소가 겹치지 않는다', () => {
    const slugs = TERMS.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('이어 주는 품목이 실제로 있는 품목이다', () => {
    for (const t of TERMS) {
      expect(t.related.length, `${t.slug} 는 이어 줄 품목이 없다`).toBeGreaterThan(0);
      for (const slug of t.related) {
        expect(getItem(slug), `${t.slug} → ${slug} 품목이 없다`).toBeDefined();
      }
    }
  });

  it('함께 보는 낱말이 실제로 있는 낱말이고, 자기 자신이 아니다', () => {
    for (const t of TERMS) {
      for (const slug of t.seeAlso ?? []) {
        expect(getTerm(slug), `${t.slug} → ${slug} 낱말이 없다`).toBeDefined();
        expect(slug).not.toBe(t.slug);
      }
    }
  });

  it('검색 결과에 쓸 제목과 설명이 길이 안에 있다', () => {
    for (const t of TERMS) {
      expect(t.title.length, `${t.slug} 제목이 길다`).toBeLessThanOrEqual(40);
      expect(t.description.length, `${t.slug} 설명이 짧다`).toBeGreaterThanOrEqual(50);
      expect(t.description.length, `${t.slug} 설명이 길다`).toBeLessThanOrEqual(200);
    }
  });

  /**
   * 글 없는 /shop 91개를 색인시키려다 겪은 일이 있다. 사전은 그보다 가벼우니
   * 아무 말이나 채워 넣고 10개를 채우기 쉽다. 최소 분량을 못 박아 둔다.
   */
  it('한 쪽마다 읽을 만한 분량이 있다', () => {
    for (const t of TERMS) {
      expect(t.body.length, `${t.slug} 문단이 적다`).toBeGreaterThanOrEqual(4);
      const chars = t.body.join('').length;
      expect(chars, `${t.slug} 본문이 ${chars}자뿐이다`).toBeGreaterThanOrEqual(600);
    }
  });

  /** 효능을 단정하는 말은 허위·과대광고가 된다 (docs/design/tone-and-manner.md) */
  it('효능을 단정하는 말을 쓰지 않는다', () => {
    const banned = ['좋아집니다', '좋아져요', '개선됩니다', '효과가 있습니다', '치료', '예방됩니다'];
    for (const t of TERMS) {
      const all = [t.short, t.summary, t.description, ...t.body, ...(t.myth?.body ?? [])].join(' ');
      for (const word of banned) {
        expect(all.includes(word), `${t.slug} 에 "${word}" 가 있다`).toBe(false);
      }
    }
  });

  it('품목 안내에서 거꾸로 찾을 수 있다', () => {
    expect(termsForItem('suncream').map((t) => t.slug)).toContain('spf-pa');
    expect(termsForItem('probiotics').map((t) => t.slug)).toContain('cfu');
    expect(termsForItem('없는품목')).toEqual([]);
  });

  it('근거로 든 주소는 https 이다', () => {
    for (const t of TERMS) {
      for (const s of t.sources ?? []) {
        expect(s.url.startsWith('https://'), `${t.slug} 의 ${s.url}`).toBe(true);
      }
    }
  });
});
