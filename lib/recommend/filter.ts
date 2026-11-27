import { isTrustedUsed, isUsed, isUsedGeneral } from '@/lib/quiz/condition';
import type { Answers, Item } from '@/lib/quiz/types';

export type Product = {
  id: string;
  name: string;
  price: number;
  image: string;
  url: string;
  isRocket: boolean;
  /** 쿠팡 카테고리 베스트 순위 (베스트 목록에서 온 상품만) */
  best?: number;
  /** 이 상품 이름에서 확인된 답변 조건 (화면 표시용) */
  matched?: string[];
  /** 가장 중요한 답변 조건이 상품명에서 확인됐는지 */
  core?: boolean;
};

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, '');

const ROCKET_BONUS = 2;
/** 쿠팡 카테고리 베스트 100 안의 상품. 실제로 많이 팔리는 상품이라 같은 조건이면 먼저 보여 준다 */
const BEST_BONUS = 1;
const SPAM_PENALTY = 4;
const SPAM_WORDS = ['정품', '100%', 'qr', '보장', '안심구매', '추천', '특가', '완판', '할인'];
/** 쉼표 앞 제목만 센다. 쿠팡 직매입 상품은 쉼표 뒤에 옵션이 붙어 길어진다 */
const LONG_NAME = 50;

/** 품목과 무관한 상품, 예산 밖 상품을 걸러낸다 (순서는 그대로) */
export function filterProducts(
  item: Item,
  products: Product[],
  range: [number, number] | null,
): Product[] {
  const must = item.mustInclude.map(norm);
  const banned = item.exclude.map(norm);
  const seenId = new Set<string>();
  const seenName = new Set<string>();

  return products.filter((p) => {
    if (!p || !p.id || !p.name || !p.url) return false;
    if (!(p.price > 0)) return false;
    const name = norm(p.name);
    if (seenId.has(p.id) || seenName.has(name)) return false;
    if (!must.some((w) => name.includes(w))) return false;
    if (banned.some((w) => name.includes(w))) return false;
    if (range && (p.price < range[0] || p.price > range[1])) return false;
    seenId.add(p.id);
    seenName.add(name);
    return true;
  });
}

/**
 * 걸러낸 뒤, 답변과 어긋나는 상품을 빼고 답변에 잘 맞는 순서로 정렬한다.
 * 가장 중요한 조건에 맞는 상품이 먼저, 그 안에서 점수순.
 * 점수 = 맞는 조건의 중요도 합 + 로켓배송 가산 − 광고성 이름 감점. 동점이면 쿠팡이 준 순서.
 */
export function rankProducts(
  item: Item,
  answers: Answers,
  products: Product[],
  range: [number, number] | null,
): Product[] {
  const wordsOf = (o: { match?: string[]; keyword?: string }) =>
    (o.match ?? o.keyword?.split(' ') ?? []).map(norm);

  const chosen = item.questions.flatMap((q) => {
    const option = q.options.find((o) => o.value === answers[q.id]);
    if (!option) return [];
    // 같은 질문에서 고르지 않은 다른 답변들의 단어 (예: 촉촉을 골랐는데 상품은 톤업)
    const mine = new Set(wordsOf(option));
    const rivals = (q.exclusive ? q.options : [])
      .filter((o) => o !== option)
      .flatMap(wordsOf)
      .filter((w) => !mine.has(w));
    return [{ priority: q.priority, option, rivals }];
  });

  // 가장 중요한 조건: 단어로 확인할 수 있는 답변 중 중요도가 가장 높은 것
  const coreOption = chosen
    .filter((c) => wordsOf(c.option).length > 0)
    .sort((a, b) => b.priority - a.priority)[0]?.option;

  // 중고를 고르지 않았으면 새 제품만 (질문이 없는 품목도, 질문지를 거치지 않은 글 속 상품도)
  const wantUsed = chosen.some((c) => c.option.condition === 'used');
  const used = item.category === 'digital' ? isUsed : isUsedGeneral;

  const scored: { p: Product; score: number; i: number; core: boolean }[] = [];
  filterProducts(item, products, range).forEach((p, i) => {
    if (!wantUsed && used(p.name)) return;
    const name = norm(p.name);
    let score = 0;
    let core = false;
    const matched: string[] = [];

    for (const { priority, option, rivals } of chosen) {
      if (option.avoid?.some((w) => name.includes(norm(w)))) return; // 답변과 어긋남
      if (option.need && !option.need.some((w) => name.includes(norm(w)))) return; // 꼭 있어야 할 말이 없음
      if (option.condition === 'used' && !isTrustedUsed(p)) return;
      if (wordsOf(option).some((w) => name.includes(w))) {
        score += priority;
        if (option === coreOption) core = true;
        if (option.reason) matched.push(option.reason);
      } else if (rivals.some((w) => name.includes(w))) {
        score -= priority; // 다른 답변에 해당하는 상품
      }
    }

    if (p.isRocket) score += ROCKET_BONUS;
    if (p.best) score += BEST_BONUS;
    if (p.name.split(',')[0].length > LONG_NAME || SPAM_WORDS.some((w) => name.includes(w))) {
      score -= SPAM_PENALTY;
      core = false; // 광고성 이름은 단어를 잔뜩 넣어 두므로 조건 일치로 치지 않는다
    }
    scored.push({ p: { ...p, matched, core }, score, i, core });
  });

  // 가장 중요한 조건에 맞는 상품을 항상 앞에 둔다
  return scored
    .sort((a, b) => Number(b.core) - Number(a.core) || b.score - a.score || a.i - b.i)
    .map((x) => x.p);
}
