import type { Product } from '@/lib/recommend/filter';

/**
 * 쿠팡 키가 없을 때 화면 확인용으로 쓰는 가짜 상품.
 * 실제 상품이 아니며 링크는 쿠팡 첫 화면으로 간다.
 */
const MOCK_PREFIX = 'mock-';

/** 지금 보여 주는 것이 예시 상품인가. "열쇠가 있느냐"로 판단하면 안 된다 — 배포한 사이트에는
 *  열쇠가 없지만 저장본이 있어 진짜 상품을 보여 준다 (lib/coupang/snapshot.ts 의 설명을 보라). */
export const isMockProduct = (p: { id: string } | undefined | null): boolean =>
  Boolean(p?.id.startsWith(MOCK_PREFIX));

export async function mockSearch(keyword: string): Promise<Product[]> {
  const base = keyword.split(' ').pop() ?? keyword;
  const prices = [12900, 18500, 24800, 32000, 45000, 68000, 89000, 129000, 189000, 259000, 349000, 459000];
  return prices.map((price, i) => ({
    id: `mock-${base}-${i}`,
    name: `[예시] ${keyword} ${['베이직', '프리미엄', '에디션'][i % 3]} ${i + 1}호`,
    price,
    image: '',
    url: 'https://www.coupang.com',
    isRocket: i % 2 === 0,
  }));
}
