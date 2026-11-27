import { describe, expect, it } from 'vitest';
import { seedKeywords } from '@/lib/coupang/keywords';
import { getItem, parseAnswers } from '@/lib/quiz';
import { BLOG_POSTS, blogItemPicks, blogKeywords, feedPosts, getPost, pinnedPosts } from './posts';

const BANNED = ['최저가', '최대 할인', '역대급', '치료', '완치', '효과가 있', '낫습니다', '낫게'];

describe('고민 해결 블로그 글', () => {
  it('크리스마스 연인 선물 글의 vs 비교표에는 열마다 상품이 붙어 있다', () => {
    const post = getPost('christmas-couple-gift');
    expect(post?.title).toContain('크리스마스');
    const vs = post?.sections.find((s) => s.table?.caption.includes('vs'))?.table;
    expect(vs?.picks?.map((p) => p.note)).toEqual(['닌텐도 스위치', '플레이스테이션 5']);
  });

  it('이번 시즌 추천은 3개, 순서대로', () => {
    expect(pinnedPosts().map((p) => p.slug)).toEqual(['christmas-couple-gift', 'christmas-kids-gift', 'electric-blanket']);
  });

  it('피드는 분류로 거를 수 있다', () => {
    expect(feedPosts('선물').every((p) => p.tag === '선물')).toBe(true);
    expect(feedPosts()).toHaveLength(BLOG_POSTS.length);
  });

  it('글의 검색어는 모두 쿠팡에서 받을 목록에 들어 있다', () => {
    const seeds = new Set(seedKeywords().map((s) => s.keyword));
    for (const k of blogKeywords()) expect(seeds.has(k), k).toBe(true);
  });

  it.each(BLOG_POSTS.map((p) => [p.slug, p] as const))('%s: 규칙을 지킨다', (_s, post) => {
    const text = JSON.stringify(post);
    for (const w of BANNED) expect(text, w).not.toContain(w);
    expect(post.title.length).toBeLessThanOrEqual(40);
    expect(post.description.length).toBeGreaterThanOrEqual(50);
    expect(post.description.length).toBeLessThanOrEqual(160);
    expect(post.faq.length).toBeGreaterThanOrEqual(2);
    expect(post.slug).toMatch(/^[a-z0-9-]+$/);
    expect(post.cover.image).toBe(`/images/blog/${post.slug}.jpg`);
    expect(JSON.stringify(post)).not.toContain('readMinutes');
    for (const sec of post.sections) {
      for (const pick of [...(sec.picks ?? []), ...(sec.table?.picks ?? [])]) {
        expect(Boolean(pick.keyword) !== Boolean(pick.item), pick.note).toBe(true);
        if (pick.item) {
          const item = getItem(pick.item);
          expect(item, pick.item).toBeDefined();
          expect(parseAnswers(item!, pick.answers ?? {}), pick.note).not.toBeNull();
        }
      }
      for (const row of sec.table?.rows ?? []) expect(row.cells.length).toBe(sec.table!.columns.length);
      if (sec.table?.picks) expect(sec.table.picks.length, sec.table.caption).toBe(sec.table.columns.length);
    }
  });
});

describe('글 상품 갱신 주기', () => {
  it('글의 검색어는 하루에 한 번 새로 받는다', () => {
    const seeds = new Map(seedKeywords().map((s) => [s.keyword, s]));
    for (const k of blogKeywords()) expect(seeds.get(k)?.minAgeMs, k).toBe(24 * 60 * 60 * 1000);
  });
});

describe('글 속 품목 칸', () => {
  it('품목 기본 검색어도 먼저 받는다', () => {
    const seeds = new Map(seedKeywords().map((s) => [s.keyword, s]));
    for (const { item } of blogItemPicks()) {
      const base = getItem(item)!.baseKeyword;
      expect(seeds.get(base)?.weight, base).toBe(6);
    }
  });
});
