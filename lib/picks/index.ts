import type { Answers, Item } from '@/lib/quiz/types';
import { airfryerPicks } from './airfryer';
import { cleanserPicks } from './cleanser';
import { creamPicks } from './cream';
import { serumPicks } from './serum';
import { suncreamPicks } from './suncream';
import type { Pick } from './types';

export type { Pick } from './types';

export const ALL_PICKS: Pick[] = [...suncreamPicks, ...serumPicks, ...creamPicks, ...cleanserPicks, ...airfryerPicks];

export function picksFor(slug: string): Pick[] {
  return ALL_PICKS.filter((p) => p.item === slug);
}

/**
 * 방문자의 답에 맞는 검증 상품을 잘 맞는 순서로 돌려준다.
 * - avoid에 걸리면 제외
 * - 가장 중요한 질문(priority가 가장 큰 질문)에 맞지 않으면 제외
 * - 나머지는 맞는 질문의 priority 합으로 순서를 정한다
 */
export function rankPicks(item: Item, answers: Answers, picks: Pick[] = picksFor(item.slug)): Pick[] {
  const top = [...item.questions].sort((a, b) => b.priority - a.priority)[0];
  return picks
    .map((pick, i) => {
      let score = 0;
      for (const q of item.questions) {
        const answer = answers[q.id];
        if (!answer) continue;
        if (pick.avoid?.[q.id]?.includes(answer)) return null;
        const fit = pick.fits[q.id]?.includes(answer) ?? false;
        if (q.id === top?.id && !fit) return null;
        if (fit) score += q.priority;
      }
      return { pick, score, i };
    })
    .filter((x): x is { pick: Pick; score: number; i: number } => x !== null)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map((x) => x.pick);
}

export type PickCopy = {
  /** 방문자의 답 → 이 상품이 맞는 이유 */
  reasons: { answer: string; text: string }[];
  /** 덜 맞을 수 있는 점 (답에 따른 주의 + 누구에게나 해당하는 주의) */
  cautions: string[];
};

/** 방문자의 답에 맞춰 설득 문구를 조립한다 */
export function copyFor(item: Item, answers: Answers, pick: Pick): PickCopy {
  const reasons: PickCopy['reasons'] = [];
  const cautions: string[] = [];
  for (const q of [...item.questions].sort((a, b) => b.priority - a.priority)) {
    const value = answers[q.id];
    const option = q.options.find((o) => o.value === value);
    if (!option) continue;
    const text = pick.pitch[q.id]?.[value];
    if (text) reasons.push({ answer: option.label, text });
    const warn = pick.warn?.[q.id]?.[value];
    if (warn) cautions.push(warn);
  }
  return { reasons, cautions: [...cautions, ...pick.caution] };
}
