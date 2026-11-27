import type { Answers, Item, Option } from '@/lib/quiz/types';

function chosen(item: Item, answers: Answers): { priority: number; option: Option }[] {
  const out: { priority: number; option: Option }[] = [];
  for (const q of item.questions) {
    const option = q.options.find((o) => o.value === answers[q.id]);
    if (option) out.push({ priority: q.priority, option });
  }
  return out;
}

/**
 * 답변의 검색어 조각을 중요한 순서로 붙이고 품목 이름을 뒤에 둔다.
 * dropCount만큼 덜 중요한 조각부터 뺀다.
 */
export function buildKeyword(item: Item, answers: Answers, dropCount = 0): string {
  const pieces = chosen(item, answers)
    .filter((c) => c.option.keyword)
    .sort((a, b) => b.priority - a.priority)
    .map((c) => c.option.keyword as string);
  const kept = pieces.slice(0, Math.max(0, pieces.length - dropCount));
  return [...kept, item.baseKeyword].join(' ');
}

/**
 * 쿠팡은 한 번에 10개만 돌려주므로 후보를 넓히기 위해 여러 검색어를 만든다.
 * 조건을 모두 넣은 검색어 + 조건 하나씩만 넣은 검색어 (중요한 순, 최대 max개)
 */
export function buildKeywords(item: Item, answers: Answers, max = 3): string[] {
  const picked = chosen(item, answers)
    .filter((c) => c.option.keyword)
    .sort((a, b) => b.priority - a.priority);
  const pieces = picked.map((c) => c.option.keyword as string);
  // 브랜드 이름(애플워치 등)은 품목을 붙이지 않은 단독 검색어도 쓴다.
  // 쿠팡은 "애플워치 스마트워치"에는 무명 저가품을, "애플워치"에는 실제 애플워치를 준다
  const solo = picked.filter((c) => c.option.solo).map((c) => c.option.keyword as string);
  const all = [buildKeyword(item, answers), ...solo, ...pieces.map((p) => `${p} ${item.baseKeyword}`), ...(item.extraKeywords ?? [])];
  return [...new Set(all)].slice(0, max);
}

/** 품목의 브랜드 답변 단독 검색어 (미리 받아 둘 목록에 넣는다) */
export function soloKeywords(item: Item): string[] {
  const out = new Set<string>();
  for (const q of item.questions) {
    for (const o of q.options) if (o.solo && o.keyword) out.add(o.keyword);
  }
  return [...out];
}

export function keywordPieceCount(item: Item, answers: Answers): number {
  return chosen(item, answers).filter((c) => c.option.keyword).length;
}

export function getPriceRange(item: Item, answers: Answers): [number, number] | null {
  for (const c of chosen(item, answers)) {
    if (c.option.priceRange) return c.option.priceRange;
  }
  return null;
}

export function buildReason(item: Item, answers: Answers): string {
  const parts = chosen(item, answers)
    .map((c) => c.option.reason)
    .filter((r): r is string => Boolean(r));
  if (parts.length === 0) return `${item.name} 인기 상품 중에서 골랐어요.`;
  return `${parts.join(', ')} 조건으로 찾았어요.`;
}
