import { blogItemPicks, blogKeywords } from '@/lib/blog/posts';
import { snsKeywords } from '@/lib/sns/items';
import { buildKeywords, soloKeywords } from '@/lib/recommend/query';
import { ALL_PICKS } from '@/lib/picks';
import { ALL_ITEMS, type Category } from '@/lib/quiz';
import { bestKey, GOLDBOX_KEY } from './keys';

export type SeedKeyword = {
  keyword: string;
  /** 클수록 먼저 받는다 (베스트 목록 > 특가 > 검증 상품 > 품목 기본 > 답 하나짜리) */
  weight: number;
  /** 받은 뒤 이 시간이 지나기 전에는 다시 받지 않는다 (기본 1시간) */
  minAgeMs?: number;
  /** 매일 이 시각(한국 시각, 0시부터 분)이 지나면 다시 받는다 (골드박스는 7시 30분에 바뀐다) */
  dailyAtKstMin?: number;
};

const HOUR = 60 * 60 * 1000;

/**
 * 분류마다 후보를 모아 올 쿠팡 카테고리 베스트 목록.
 * 베스트 100에 든 상품 중 품목 조건(이름에 들어갈 단어, 제외 단어)에 맞는 것만 쓰인다.
 */
export const CATEGORY_BEST: Record<Category, number[]> = {
  beauty: [1010],
  home: [1016, 1013],
  // 1012는 식품(달걀·무), 1014는 유아용품, 1024는 식품이 와서 선물·건강 후보를 흐린다 (2026-11-21 실제 응답 확인)
  gift: [1010],
  health: [],
  digital: [1016],
};

/**
 * 미리 받아 둘 목록.
 * 1) 카테고리 베스트 (한 번에 100개라 가장 먼저, 하루 한 번)
 * 2) 골드박스 특가 (매일 7시 30분 이후 한 번)
 * 3) 검증 상품, 품목 기본 검색어, "답 하나 + 품목" 검색어 (한 번에 10개)
 * 답변 조합마다 검색어를 만들면 수천 개가 되어 한도 안에서 받을 수 없으므로,
 * 결과 화면에서 이들을 합쳐 고른다.
 */
export function seedKeywords(): SeedKeyword[] {
  const out = new Map<string, SeedKeyword>();
  const add = (keyword: string, weight: number, extra: Partial<SeedKeyword> = {}) => {
    const k = keyword.trim().replace(/\s+/g, ' ');
    if (!k) return;
    const prev = out.get(k);
    out.set(k, { ...prev, ...extra, keyword: k, weight: Math.max(prev?.weight ?? 0, weight) });
  };
  for (const id of new Set(Object.values(CATEGORY_BEST).flat())) add(bestKey(id), 10, { minAgeMs: 24 * HOUR });
  add(GOLDBOX_KEY, 9, { minAgeMs: 6 * HOUR, dailyAtKstMin: 7 * 60 + 30 });
  // 장보기 페이지(달걀·우유·채소)용 신선식품 베스트. 추천 후보에는 섞지 않는다
  add(bestKey(1012), 10, { minAgeMs: 24 * HOUR });
  // 고민 해결 글에 들어가는 상품 (연말 시즌이라 검증 상품·품목보다 먼저 받는다)
  // 순위가 매일 바뀌므로 하루에 한 번 새로 받는다 (검색 결과는 최대 10개까지 모두 저장)
  for (const k of blogKeywords()) add(k, 6, { minAgeMs: 24 * HOUR });
  // SNS 핫템 영상에 붙는 상품
  for (const k of snsKeywords()) add(k, 6, { minAgeMs: 24 * HOUR });
  // 글 속 품목 질문지 칸: 품목 기본 검색어와 가장 중요한 조건 하나짜리 검색어
  for (const { item: slug, answers } of blogItemPicks()) {
    const item = ALL_ITEMS.find((i) => i.slug === slug);
    if (!item) continue;
    add(item.baseKeyword, 6, { minAgeMs: 24 * HOUR });
    for (const k of buildKeywords(item, answers, 2).slice(1)) add(k, 6, { minAgeMs: 24 * HOUR });
  }
  for (const pick of ALL_PICKS) add(pick.search, 3);
  for (const item of ALL_ITEMS) {
    // 노트북·게이밍은 객단가가 높아 검증 상품보다도 먼저 받는다 (기본 검색어 → 답 하나짜리 순)
    // 아이 선물은 크리스마스(12월)·어린이날(5월) 대목이라 노트북·게이밍만큼 먼저 받는다
    const digital = item.category === 'digital' || item.slug === 'gift-kids';
    add(item.baseKeyword, digital ? 5 : 2);
    // 브랜드 단독 검색어(애플워치·갤럭시워치·아이패드 등)는 실제 정품이 나오므로 기본 검색어만큼 먼저 받는다
    for (const k of soloKeywords(item)) add(k, digital ? 5 : 2);
    // 후보가 적은 품목의 보강 검색어
    for (const k of item.extraKeywords ?? []) add(k, digital ? 5 : 2);
    // 선물(연말·설 시즌)은 답 하나짜리 검색어도 기본 검색어만큼 먼저 받는다
    const optionWeight = digital ? 4 : item.category === 'gift' ? 2 : 1;
    for (const q of item.questions) {
      for (const o of q.options) if (o.keyword) add(`${o.keyword} ${item.baseKeyword}`, optionWeight);
    }
  }
  return [...out.values()];
}
