import { describe, expect, it } from 'vitest';
import { BLOG_POSTS } from '@/lib/blog/posts';
import { blogPostingLd, breadcrumbLd, siteLd } from '@/lib/schema';
import { SITE_URL } from '@/lib/site';

const HOME = { name: '홈', href: '/' };

describe('길 안내(BreadcrumbList)', () => {
  const ld = breadcrumbLd([HOME, { name: '뭐가 다른가요', href: '/vs' }, { name: '세럼 vs 크림', href: '/vs/serum-cream' }]);

  it('칸 번호가 1부터 순서대로 붙는다', () => {
    expect(ld.itemListElement.map((e) => e.position)).toEqual([1, 2, 3]);
  });

  it('주소를 전체 주소로 적는다 (상대 주소는 구글이 못 읽는다)', () => {
    for (const e of ld.itemListElement) {
      expect(e.item.startsWith(SITE_URL)).toBe(true);
      expect(e.item).toMatch(/^https?:\/\//);
    }
  });

  it('첫 화면은 주소를 / 로 끝맺는다', () => {
    expect(ld.itemListElement[0].item).toBe(`${SITE_URL}/`);
  });

  it('마지막 칸이 지금 보고 있는 화면이다', () => {
    const last = ld.itemListElement[2];
    expect(last.name).toBe('세럼 vs 크림');
    expect(last.item).toBe(`${SITE_URL}/vs/serum-cream`);
  });
});

describe('사이트 신원(Organization · WebSite)', () => {
  const graph = siteLd()['@graph'];
  const org = graph.find((n) => n['@type'] === 'Organization')!;
  const site = graph.find((n) => n['@type'] === 'WebSite')!;

  it('둘 다 들어 있다', () => {
    expect(org).toBeDefined();
    expect(site).toBeDefined();
  });

  it('WebSite 가 가리키는 발행처가 같은 글의 Organization 이다', () => {
    expect((site as { publisher: { '@id': string } }).publisher['@id']).toBe(org['@id']);
  });

  it('로고를 적지 않는다 — 우리는 로고 그림 파일이 없다', () => {
    // 공유용 배너(og-4.jpg)는 배너지 로고가 아니다. 그걸 로고라고 적으면 거짓이 된다.
    expect(JSON.stringify(siteLd())).not.toContain('logo');
  });
});

describe('고민 해결 글(BlogPosting)', () => {
  it.each(BLOG_POSTS.map((p) => [p.slug, p] as const))('%s — 필요한 칸이 다 있다', (slug, post) => {
    const node = blogPostingLd(post)['@graph'][0] as unknown as Record<string, string>;
    expect(node.headline).toBe(post.title);
    expect(node.description.length).toBeGreaterThan(5);
    expect(node.image).toBe(`${SITE_URL}${post.cover.image}`);
    expect(node.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(node.mainEntityOfPage).toBe(`${SITE_URL}/concern/${slug}`);
  });

  it('자주 묻는 질문을 화면에 있는 것과 같은 수만큼 적는다', () => {
    for (const post of BLOG_POSTS) {
      const faq = blogPostingLd(post)['@graph'][1] as unknown as { mainEntity: unknown[] };
      expect(faq.mainEntity).toHaveLength(post.faq.length);
    }
  });
});

describe('적지 않기로 한 것', () => {
  const everything = JSON.stringify([
    siteLd(),
    breadcrumbLd([HOME]),
    ...BLOG_POSTS.map(blogPostingLd),
  ]);

  // 가격과 재고는 우리가 정하지 않는다. 쿠팡 값을 우리 상품인 양 적으면 거짓이고,
  // 값이 바뀌는 순간 그대로 틀린 표식이 된다.
  it.each(['"Product"', '"offers"', '"price"', '"AggregateRating"'])('%s 를 쓰지 않는다', (word) => {
    expect(everything).not.toContain(word);
  });
});
