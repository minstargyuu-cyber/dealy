import { describe, expect, it } from 'vitest';
import { BEAUTY_PRODUCTS, QUESTIONS, type GuessProduct, type Tag } from './beauty';
import { GuessEngine, truthOf, type AnswerKey, type Step } from './engine';

const TAGS = Object.keys(QUESTIONS) as Tag[];

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

type Player = (target: GuessProduct, tag: Tag, rng: () => number) => AnswerKey;

/** 정답표대로 정확히 답하는 사람. 경우에 따라 다른 특징은 "모르겠어요" */
const perfect: Player = (t, tag) => ({ y: 'yes', m: 'unknown', n: 'no' } as const)[truthOf(t, tag)];

/** 현실적인 사람: 가끔 애매하게 답하고, 6%는 반대로 답한다 */
const noisy: Player = (t, tag, rng) => {
  const truth = truthOf(t, tag);
  const r = rng();
  if (truth === 'm') return (['yes', 'probably', 'unknown', 'probablyNot', 'no'] as const)[Math.floor(r * 5)];
  const flip = r < 0.06;
  const soft = r > 0.8;
  const isYes = (truth === 'y') !== flip;
  if (isYes) return soft ? 'probably' : 'yes';
  return soft ? 'probablyNot' : 'no';
};

function play(engine: GuessEngine, target: GuessProduct, player: Player, rng: () => number) {
  const steps: Step[] = [];
  const rejected: string[] = [];
  for (let guard = 0; guard < 200; guard++) {
    const d = engine.decide(steps, rejected, rng);
    if (d.kind === 'giveup') return { won: false, questions: steps.length, guesses: rejected.length };
    if (d.kind === 'guess') {
      if (d.product.id === target.id) return { won: true, questions: steps.length, guesses: rejected.length + 1 };
      rejected.push(d.product.id);
      continue;
    }
    steps.push({ tag: d.tag, answer: player(target, d.tag, rng) });
  }
  throw new Error('끝나지 않는 게임');
}

describe('정답표', () => {
  it('제품 id가 겹치지 않는다', () => {
    expect(new Set(BEAUTY_PRODUCTS.map((p) => p.id)).size).toBe(BEAUTY_PRODUCTS.length);
  });

  it('모든 특징 이름이 질문 목록에 있다', () => {
    for (const p of BEAUTY_PRODUCTS) {
      for (const t of [...p.yes, ...p.maybe]) expect(TAGS, `${p.name}: ${t}`).toContain(t);
      expect(p.yes.filter((t) => p.maybe.includes(t)), p.name).toEqual([]);
    }
  });

  it('어떤 두 제품도 "예/아니오"가 갈리는 질문이 하나 이상 있다', () => {
    const clash: string[] = [];
    for (let i = 0; i < BEAUTY_PRODUCTS.length; i++) {
      for (let j = i + 1; j < BEAUTY_PRODUCTS.length; j++) {
        const a = BEAUTY_PRODUCTS[i];
        const b = BEAUTY_PRODUCTS[j];
        const split = TAGS.some((t) => {
          const x = truthOf(a, t);
          const y = truthOf(b, t);
          return (x === 'y' && y === 'n') || (x === 'n' && y === 'y');
        });
        if (!split) clash.push(`${a.name} / ${b.name}`);
      }
    }
    expect(clash).toEqual([]);
  });

  it('모든 질문이 적어도 한 제품을 가른다', () => {
    for (const t of TAGS) {
      expect(BEAUTY_PRODUCTS.some((p) => p.yes.includes(t)), t).toBe(true);
    }
  });
});

describe('자동 플레이', () => {
  const engine = new GuessEngine();

  it('정확히 답하면 모든 제품을 첫 추측에 맞힌다', () => {
    const rng = seeded(1);
    const results = BEAUTY_PRODUCTS.map((t) => ({ name: t.name, ...play(engine, t, perfect, rng) }));
    const missed = results.filter((r) => !r.won || r.guesses > 1).map((r) => r.name);
    const avg = results.reduce((a, r) => a + r.questions, 0) / results.length;
    const max = Math.max(...results.map((r) => r.questions));
    console.log(`[정확한 답] 평균 질문 ${avg.toFixed(1)}개, 최대 ${max}개, 제품 ${results.length}종`);
    expect(missed).toEqual([]);
    expect(avg).toBeLessThanOrEqual(12);
  });

  it('가끔 틀리게 답해도 대부분 맞힌다', () => {
    const rng = seeded(7);
    const ROUNDS = 20;
    let won = 0;
    let first = 0;
    let questions = 0;
    const lost: Record<string, number> = {};
    for (let r = 0; r < ROUNDS; r++) {
      for (const t of BEAUTY_PRODUCTS) {
        const g = play(engine, t, noisy, rng);
        questions += g.questions;
        if (g.won) {
          won++;
          if (g.guesses === 1) first++;
        } else lost[t.name] = (lost[t.name] ?? 0) + 1;
      }
    }
    const total = ROUNDS * BEAUTY_PRODUCTS.length;
    const worst = Object.entries(lost)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([n, c]) => `${n} ${c}/${ROUNDS}`);
    console.log(
      `[가끔 틀린 답] ${total}판: 첫 추측 정답 ${((first / total) * 100).toFixed(1)}%, ` +
        `3번 안에 정답 ${((won / total) * 100).toFixed(1)}%, 평균 질문 ${(questions / total).toFixed(1)}개`,
    );
    console.log(`[가장 자주 놓친 제품] ${worst.join(', ') || '없음'}`);
    expect(won / total).toBeGreaterThanOrEqual(0.9);
  }, 120_000);
});
