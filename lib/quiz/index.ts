import { beautyItems } from './items/beauty';
import { beautyItems2 } from './items/beauty2';
import { homeItems } from './items/home';
import { homeItems2 } from './items/home2';
import { giftItems } from './items/gift';
import { healthItems } from './items/health';
import { fitnessItems } from './items/fitness';
import { digitalItems } from './items/digital';
import { CATEGORIES, type Answers, type Category, type Item, type Option, type Question } from './types';

export * from './types';

export const ALL_ITEMS: Item[] = [
  ...beautyItems,
  ...beautyItems2,
  ...homeItems,
  ...homeItems2,
  ...giftItems,
  ...healthItems,
  ...fitnessItems,
  ...digitalItems,
];

const plain = (s: string) => s.toLowerCase().replace(/[\s·]+/g, '');

/** 검색어와 이름이 겹치는 품목을 찾는다 (예: "밥솥" → 전기밥솥) */
export function searchItems(query: string): Item[] {
  const q = plain(query);
  if (q.length < 2) return [];
  return ALL_ITEMS.filter((item) => {
    const names = [item.name, item.baseKeyword, ...item.mustInclude].map(plain);
    return names.some((n) => n.length >= 2 && (n.includes(q) || q.includes(n)));
  });
}

export function getItem(slug: string): Item | undefined {
  return ALL_ITEMS.find((i) => i.slug === slug);
}

export function getItemsByCategory(category: Category): Item[] {
  return ALL_ITEMS.filter((i) => i.category === category && !i.hidden);
}

export function isCategory(value: string): value is Category {
  return Object.prototype.hasOwnProperty.call(CATEGORIES, value);
}

/** 주소의 답변을 검증한다. 하나라도 빠지거나 잘못되면 null */
/** 지금까지 고른 답을 고려해 실제로 보여 줄 답변들 */
export function visibleOptions(question: Question, answers: Answers): Option[] {
  const shown = question.options.filter(
    (o) => !o.hideWhen?.some((r) => answers[r.question] !== undefined && r.is.includes(answers[r.question])),
  );
  // 모두 숨겨지는 일은 없어야 하지만, 혹시 그렇다면 원래 답변을 그대로 쓴다
  return shown.length > 0 ? shown : question.options;
}

export function parseAnswers(
  item: Item,
  params: Record<string, string | string[] | undefined>,
): Answers | null {
  const answers: Answers = {};
  for (const q of item.questions) {
    const raw = params[q.id] ?? q.fallback;
    if (typeof raw !== 'string') return null;
    if (!q.options.some((o) => o.value === raw)) return null;
    answers[q.id] = raw;
    // 앞 답변 때문에 숨겨지는 답이면, 보여 줄 수 있는 첫 답으로 바꾼다 (없는 조합의 주소로 들어온 경우)
    const shown = visibleOptions(q, answers);
    if (!shown.some((o) => o.value === raw)) answers[q.id] = shown[0].value;
  }
  return answers;
}

/** 답변을 항상 같은 순서의 주소 문자열로 만든다 */
export function answersToQuery(item: Item, answers: Answers): string {
  const sp = new URLSearchParams();
  for (const q of item.questions) sp.set(q.id, answers[q.id]);
  return sp.toString();
}
