import type { Product } from '@/lib/recommend/filter';

/**
 * 쿠팡 키가 없을 때 화면 확인용으로 쓰는 가짜 상품.
 * 실제 상품이 아니며 링크는 쿠팡 첫 화면으로 간다.
 */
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
