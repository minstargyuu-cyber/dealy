import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const MSG =
  '검색 API의 시간당 사용 횟수 (API 가이드 - 문서 참고) 를 초과했습니다. 2026-11-18T17:58:24.190936793 이후에 다시 시도해 주시기 바랍니다.';

describe('쿠팡 검색 한도 초과 대응', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    delete (globalThis as Record<string, unknown>).__coupangBlockedUntil;
  });

  it('한도 초과 메시지를 알아보고, 적힌 시각까지 쉰다', async () => {
    const { blockFromMessage, isLimitMessage } = await import('./client');
    expect(isLimitMessage('403', MSG)).toBe(true);
    expect(isLimitMessage('400', 'limit is out of range')).toBe(false);
    const now = Date.parse('2026-11-17T09:00:00Z');
    expect(blockFromMessage(MSG, now)).toBe(Date.parse('2026-11-18T17:58:24Z'));
    expect(blockFromMessage('시간 정보 없음', now)).toBe(now + 60 * 60 * 1000);
  });

  it('한도 초과를 한 번 받으면 그 뒤로는 쿠팡을 부르지 않는다', async () => {
    vi.stubEnv('COUPANG_ACCESS_KEY', 'test-access');
    vi.stubEnv('COUPANG_SECRET_KEY', 'test-secret');
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ rCode: '403', rMessage: MSG })));
    vi.stubGlobal('fetch', fetchMock);
    const { searchProducts } = await import('./client');
    await expect(searchProducts('선크림')).rejects.toThrow('403');
    await expect(searchProducts('세럼')).rejects.toThrow('쉬는 중');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('저장본 키에 따라 검색, 카테고리 베스트, 골드박스 주소를 부르고 순위를 남긴다', async () => {
    vi.stubEnv('COUPANG_ACCESS_KEY', 'test-access');
    vi.stubEnv('COUPANG_SECRET_KEY', 'test-secret');
    const urls: string[] = [];
    const raw = [{ productId: 1, productName: '그램 노트북', productPrice: 1000, productImage: 'i', productUrl: 'u', isRocket: true, rank: 3 }];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        urls.push(url);
        const data = url.includes('/search') ? { landingUrl: 'L', productData: raw } : raw;
        return new Response(JSON.stringify({ rCode: '0', data }));
      }),
    );
    const { fetchByKey } = await import('./client');
    const best = await fetchByKey('best:1016');
    expect(best[0]).toMatchObject({ id: '1', name: '그램 노트북', best: 3, isRocket: true });
    await fetchByKey('goldbox');
    const found = await fetchByKey('노트북');
    expect(found.landingUrl).toBe('L');
    expect(found[0].best).toBeUndefined();
    expect(urls[0]).toContain('/products/bestcategories/1016?limit=100');
    expect(urls[1]).toContain('/products/goldbox');
    expect(urls[2]).toContain('/products/search?keyword=');
  });
});
