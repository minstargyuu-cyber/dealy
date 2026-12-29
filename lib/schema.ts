/**
 * 구조화 데이터(JSON-LD). 검색엔진에게 이 화면이 무엇인지 기계가 읽을 수 있게 적어 준다.
 *
 * 무엇을 넣고 무엇을 뺐는가:
 *  - **BreadcrumbList** — 넣는다. 검색 결과에서 주소 대신 길 안내가 뜬다. 지금도 쓰이는 기능이다.
 *  - **Organization / WebSite** — 넣는다. 결과에 주소 대신 사이트 이름이 뜨게 하는 쪽을 노린다.
 *  - **BlogPosting** — 고민 해결 글에만 넣는다. 거기에만 쓴 날짜와 표지 사진이 실제로 있다.
 *  - **FAQPage** — 더 늘리지 않는다. 2026년 5월 7일부터 구글 검색 결과에 나오지 않는다.
 *  - **Product** — 넣지 않는다. 가격과 재고를 우리가 정하지 않는다. 쿠팡 값을 우리 상품인 양
 *    적는 것은 거짓이고, 값이 바뀌면 그대로 틀린 표식이 된다.
 *
 * 공통 규칙: **화면에 없는 것을 적지 않는다.** 날짜가 없으면 날짜를 쓰지 않고, 로고 파일이
 * 없으면 배너를 로고라고 적지 않는다.
 */
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from '@/lib/site';

export type Crumb = { name: string; href: string };

/** 주소 한 칸을 전체 주소로. 첫 화면은 '/' 로 끝맺는다 */
const abs = (href: string) => SITE_URL + (href === '/' ? '/' : href);

export function breadcrumbLd(items: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: abs(c.href),
    })),
  };
}

export function siteLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#org`,
        name: SITE_NAME,
        alternateName: 'DEALY',
        url: `${SITE_URL}/`,
        description: SITE_TAGLINE,
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#site`,
        name: SITE_NAME,
        alternateName: 'DEALY',
        url: `${SITE_URL}/`,
        inLanguage: 'ko-KR',
        publisher: { '@id': `${SITE_URL}/#org` },
      },
    ],
  };
}

type PostLike = {
  slug: string;
  title: string;
  summary: string;
  date: string;
  cover: { image: string };
  faq: { q: string; a: string }[];
};

export function blogPostingLd(post: PostLike) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.summary,
        image: `${SITE_URL}${post.cover.image}`,
        datePublished: post.date,
        inLanguage: 'ko-KR',
        mainEntityOfPage: `${SITE_URL}/concern/${post.slug}`,
        author: { '@type': 'Organization', name: `${SITE_NAME} 에디터`, url: `${SITE_URL}/` },
        publisher: { '@type': 'Organization', name: SITE_NAME, url: `${SITE_URL}/` },
      },
      {
        '@type': 'FAQPage',
        mainEntity: post.faq.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };
}
