import { BEAUTY_PRODUCTS, QUESTIONS, type GuessProduct, type Tag } from './beauty';

export type AnswerKey = 'yes' | 'probably' | 'unknown' | 'probablyNot' | 'no';

export const ANSWERS: { key: AnswerKey; label: string }[] = [
  { key: 'yes', label: '예' },
  { key: 'probably', label: '아마도요' },
  { key: 'unknown', label: '모르겠어요' },
  { key: 'probablyNot', label: '아마 아닐걸요' },
  { key: 'no', label: '아니오' },
];

export type Step = { tag: Tag; answer: AnswerKey };

type Truth = 'y' | 'm' | 'n';

/**
 * 제품의 실제 특징이 주어졌을 때 사람이 각 답을 고를 확률.
 * 한두 번 잘못 답해도 정답이 완전히 탈락하지 않도록 0을 쓰지 않는다.
 */
const LIK: Record<Truth, Record<AnswerKey, number>> = {
  y: { yes: 0.72, probably: 0.17, unknown: 0.06, probablyNot: 0.03, no: 0.02 },
  m: { yes: 0.22, probably: 0.22, unknown: 0.12, probablyNot: 0.22, no: 0.22 },
  n: { yes: 0.02, probably: 0.03, unknown: 0.06, probablyNot: 0.17, no: 0.72 },
};

const ANSWER_KEYS = ANSWERS.map((a) => a.key);
export const ALL_TAGS = Object.keys(QUESTIONS) as Tag[];

/** 추측을 시작하는 확신 수준 */
export const CONFIDENT = 0.8;
/** 첫 추측까지의 최대 질문 수, 틀릴 때마다 더 물을 수 있는 질문 수, 최대 추측 횟수 */
export const FIRST_LIMIT = 20;
export const EXTRA_PER_MISS = 6;
export const MAX_GUESSES = 3;
const MIN_GAIN = 0.01;

export function truthOf(product: GuessProduct, tag: Tag): Truth {
  if (product.yes.includes(tag)) return 'y';
  if (product.maybe.includes(tag)) return 'm';
  return 'n';
}

export class GuessEngine {
  readonly products: GuessProduct[];
  private readonly truth: Truth[][];

  constructor(products: GuessProduct[] = BEAUTY_PRODUCTS) {
    this.products = products;
    this.truth = products.map((p) => ALL_TAGS.map((t) => truthOf(p, t)));
  }

  /** 지금까지의 답과 틀린 추측을 반영한 제품별 확률 */
  posterior(steps: Step[], rejected: string[] = []): number[] {
    const post: number[] = this.products.map((p) => (rejected.includes(p.id) ? 0 : 1));
    for (const { tag, answer } of steps) {
      const q = ALL_TAGS.indexOf(tag);
      if (q < 0) continue;
      for (let i = 0; i < post.length; i++) post[i] *= LIK[this.truth[i][q]][answer];
    }
    const sum = post.reduce((a, b) => a + b, 0);
    return sum > 0 ? post.map((v) => v / sum) : post;
  }

  top(post: number[]): { index: number; p: number } {
    let index = 0;
    for (let i = 1; i < post.length; i++) if (post[i] > post[index]) index = i;
    return { index, p: post[index] };
  }

  private static entropy(dist: number[]): number {
    let h = 0;
    for (const v of dist) if (v > 0) h -= v * Math.log2(v);
    return h;
  }

  /** 이 질문을 했을 때 줄어들 것으로 기대되는 불확실성 */
  private gain(post: number[], q: number, base: number): number {
    let expected = 0;
    for (const a of ANSWER_KEYS) {
      let pa = 0;
      const next = new Array<number>(post.length);
      for (let i = 0; i < post.length; i++) {
        next[i] = post[i] * LIK[this.truth[i][q]][a];
        pa += next[i];
      }
      if (pa <= 0) continue;
      for (let i = 0; i < next.length; i++) next[i] /= pa;
      expected += pa * GuessEngine.entropy(next);
    }
    return base - expected;
  }

  /**
   * 남은 후보를 가장 잘 가르는 질문을 고른다.
   * 매번 같은 순서가 되지 않도록 최고 점수에 가까운 질문 중에서 고른다.
   */
  nextQuestion(post: number[], asked: Tag[], rng: () => number = Math.random): Tag | null {
    const base = GuessEngine.entropy(post);
    const scored: { tag: Tag; gain: number }[] = [];
    ALL_TAGS.forEach((tag, q) => {
      if (asked.includes(tag)) return;
      scored.push({ tag, gain: this.gain(post, q, base) });
    });
    if (scored.length === 0) return null;
    scored.sort((a, b) => b.gain - a.gain);
    if (scored[0].gain < MIN_GAIN) return null;
    const near = scored.filter((s) => s.gain >= scored[0].gain * 0.92).slice(0, 3);
    return near[Math.floor(rng() * near.length)].tag;
  }

  /** 다음에 할 일: 질문을 더 할지, 추측할지 */
  decide(
    steps: Step[],
    rejected: string[],
    rng: () => number = Math.random,
  ): { kind: 'ask'; tag: Tag } | { kind: 'guess'; product: GuessProduct; confidence: number } | { kind: 'giveup' } {
    if (rejected.length >= MAX_GUESSES) return { kind: 'giveup' };
    const post = this.posterior(steps, rejected);
    const best = this.top(post);
    if (best.p <= 0) return { kind: 'giveup' };

    const limit = FIRST_LIMIT + EXTRA_PER_MISS * rejected.length;
    const guess = { kind: 'guess' as const, product: this.products[best.index], confidence: best.p };
    if (best.p >= CONFIDENT || steps.length >= limit) return guess;

    const tag = this.nextQuestion(post, steps.map((s) => s.tag), rng);
    return tag ? { kind: 'ask', tag } : guess;
  }
}
