/**
 * 담아둔 상품. 그 사람의 브라우저에만 저장한다 (로그인 없음).
 *
 * 담았을 때의 가격(price)과 시각(at)을 함께 저장하는 것이 핵심이다.
 * 나중에 "담았을 때보다 얼마 내렸는지"를 재는 기준선이기 때문이다.
 *
 * localStorage 는 사생활 보호 모드나 저장 공간이 꽉 찬 경우에 던진다.
 * 담아두기가 안 되는 것보다 화면이 죽는 쪽이 훨씬 나쁘므로, 여기서는 절대 던지지 않는다.
 */

export type SavedItem = {
  id: string;
  name: string;
  image: string;
  url: string;
  /** 담았을 때의 가격 (기준선) */
  price: number;
  /** 담은 시각 (ms) */
  at: number;
  /** 쿠팡에서 한 번 열어 봤다 */
  seen?: boolean;
};

export const SAVED_KEY = 'dealy.saved';
export const SAVED_MAX = 100;

/** 담아둔 목록이 바뀌었을 때 같은 화면의 다른 자리(머릿말 개수 등)에 알린다 */
export const SAVED_EVENT = 'dealy:saved';

function store(): Storage | undefined {
  try {
    return (globalThis as { localStorage?: Storage }).localStorage ?? undefined;
  } catch {
    return undefined;
  }
}

function clean(raw: unknown): SavedItem[] {
  if (!Array.isArray(raw)) return [];
  const out: SavedItem[] = [];
  const seen = new Set<string>();
  for (const v of raw) {
    if (!v || typeof v !== 'object') continue;
    const o = v as Record<string, unknown>;
    const id = typeof o.id === 'string' ? o.id : '';
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push({
      id,
      name: typeof o.name === 'string' ? o.name : '',
      image: typeof o.image === 'string' ? o.image : '',
      url: typeof o.url === 'string' ? o.url : '',
      price: typeof o.price === 'number' ? o.price : 0,
      at: typeof o.at === 'number' ? o.at : 0,
      ...(o.seen === true ? { seen: true as const } : {}),
    });
  }
  return out.slice(0, SAVED_MAX);
}

export function readSaved(): SavedItem[] {
  try {
    const text = store()?.getItem(SAVED_KEY);
    if (!text) return [];
    return clean(JSON.parse(text));
  } catch {
    return [];
  }
}

/**
 * 저장하고 새 목록을 돌려준다.
 * 저장할 수 없는 브라우저(사생활 보호 모드·저장 공간 부족)에서는 **바꾸기 전 목록을 그대로 돌려준다.**
 * 그래야 하트만 채워져 담긴 것처럼 보이는 일이 없다.
 */
function write(list: SavedItem[], prev: SavedItem[]): SavedItem[] {
  const kept = list.slice(0, SAVED_MAX);
  const box = store();
  if (!box) return prev;
  try {
    box.setItem(SAVED_KEY, JSON.stringify(kept));
  } catch {
    return prev;
  }
  try {
    (globalThis as { dispatchEvent?: (e: Event) => boolean }).dispatchEvent?.(new Event(SAVED_EVENT));
  } catch {
    /* 알림은 못 보내도 저장은 됐다 */
  }
  return kept;
}

/** 담겨 있으면 빼고, 없으면 맨 앞에 담는다 */
export function toggleSaved(item: Omit<SavedItem, 'at'>): SavedItem[] {
  const list = readSaved();
  const hit = list.find((s) => s.id === item.id);
  if (hit) return write(list.filter((s) => s.id !== item.id), list);
  return write([{ ...item, at: Date.now() }, ...list], list);
}

export function removeSaved(id: string): SavedItem[] {
  const list = readSaved();
  return write(list.filter((s) => s.id !== id), list);
}

/** 쿠팡에서 열어 본 표시 (목록을 위에서부터 훑을 때 어디까지 봤는지 남긴다) */
export function markSeen(id: string): SavedItem[] {
  const list = readSaved();
  return write(list.map((s) => (s.id === id ? { ...s, seen: true } : s)), list);
}

export function isSaved(list: SavedItem[], id: string): boolean {
  return list.some((s) => s.id === id);
}
