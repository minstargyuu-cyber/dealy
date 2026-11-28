import { beforeEach, describe, expect, it } from 'vitest';
import { isSaved, markSeen, readSaved, removeSaved, SAVED_KEY, SAVED_MAX, toggleSaved } from './store';

/** 브라우저의 localStorage 흉내 */
function fakeStorage(init: Record<string, string> = {}) {
  const box: Record<string, string> = { ...init };
  return {
    getItem: (k: string) => box[k] ?? null,
    setItem: (k: string, v: string) => {
      box[k] = v;
    },
    removeItem: (k: string) => {
      delete box[k];
    },
    box,
  };
}

const prod = (id: string) => ({ id, name: `상품 ${id}`, image: 'i', url: 'u', price: 10_000 });

const g = globalThis as { localStorage?: unknown };

describe('담아두기 저장소', () => {
  beforeEach(() => {
    g.localStorage = fakeStorage();
  });

  it('담으면 들어가고 다시 담으면 빠진다', () => {
    expect(toggleSaved(prod('a'))).toHaveLength(1);
    expect(readSaved()[0].id).toBe('a');
    expect(toggleSaved(prod('a'))).toHaveLength(0);
    expect(readSaved()).toEqual([]);
  });

  it('같은 id 를 두 번 담아도 하나만 남는다', () => {
    toggleSaved(prod('a'));
    g.localStorage = fakeStorage({ [SAVED_KEY]: JSON.stringify([{ ...prod('a'), at: 1 }, { ...prod('a'), at: 2 }]) });
    expect(readSaved()).toHaveLength(1);
  });

  it('담은 시각 at 이 함께 저장된다', () => {
    const list = toggleSaved(prod('a'));
    expect(list[0].at).toBeGreaterThan(0);
  });

  it('최근 담은 것이 앞에 온다', () => {
    toggleSaved(prod('a'));
    toggleSaved(prod('b'));
    expect(readSaved().map((s) => s.id)).toEqual(['b', 'a']);
  });

  it('100개가 넘으면 오래된 것부터 버린다', () => {
    for (let i = 0; i <= SAVED_MAX; i += 1) toggleSaved(prod(`p${i}`));
    const list = readSaved();
    expect(list).toHaveLength(SAVED_MAX);
    expect(list.map((s) => s.id)).not.toContain('p0');
  });

  it('저장된 값이 깨졌으면 빈 목록으로 시작한다', () => {
    g.localStorage = fakeStorage({ [SAVED_KEY]: '{깨진 값' });
    expect(readSaved()).toEqual([]);
    g.localStorage = fakeStorage({ [SAVED_KEY]: '"배열이 아님"' });
    expect(readSaved()).toEqual([]);
  });

  it('localStorage 가 던져도 빈 목록을 돌려주고 터지지 않는다', () => {
    g.localStorage = {
      getItem: () => {
        throw new Error('사생활 보호 모드');
      },
      setItem: () => {
        throw new Error('사생활 보호 모드');
      },
    };
    expect(readSaved()).toEqual([]);
    expect(() => toggleSaved(prod('a'))).not.toThrow();
  });

  it('localStorage 가 아예 없어도 터지지 않는다', () => {
    delete g.localStorage;
    expect(readSaved()).toEqual([]);
    expect(toggleSaved(prod('a'))).toEqual([]);
  });

  it('removeSaved 는 그 상품만 뺀다', () => {
    toggleSaved(prod('a'));
    toggleSaved(prod('b'));
    expect(removeSaved('a').map((s) => s.id)).toEqual(['b']);
  });

  it('markSeen 은 seen 을 true 로 바꾼다', () => {
    toggleSaved(prod('a'));
    expect(markSeen('a')[0].seen).toBe(true);
    expect(readSaved()[0].seen).toBe(true);
  });

  it('isSaved 로 담긴 상품인지 본다', () => {
    const list = toggleSaved(prod('a'));
    expect(isSaved(list, 'a')).toBe(true);
    expect(isSaved(list, 'b')).toBe(false);
  });
});
