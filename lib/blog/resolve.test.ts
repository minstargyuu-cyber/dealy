import { describe, expect, it } from 'vitest';
import type { Product } from '@/lib/recommend/filter';
import { dedupePicks, type ResolvedPick } from './resolve';

const prod = (id: string): Product => ({ id, name: id, price: 1000, image: 'x', url: 'u', isRocket: false });
const slot = (ids: string[], count = 3): ResolvedPick => ({ pick: { note: '', count }, products: ids.map(prod), verified: false });

describe('글 안 상품 중복', () => {
  it('앞 칸에 나온 상품은 뒤 칸에서 빼고 여분으로 채운다', () => {
    const out = dedupePicks([[slot(['a', 'b', 'c', 'd'])], [slot(['a', 'e', 'b', 'f', 'g'])]]);
    expect(out[0][0].products.map((p) => p.id)).toEqual(['a', 'b', 'c']);
    expect(out[1][0].products.map((p) => p.id)).toEqual(['e', 'f', 'g']);
  });
  it('새 상품이 없으면 비워 두지 않는다', () => {
    const out = dedupePicks([[slot(['a'])], [slot(['a'])]]);
    expect(out[1][0].products.map((p) => p.id)).toEqual(['a']);
  });
});
