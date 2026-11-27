import 'server-only';
import type { Product } from '@/lib/recommend/filter';
import { mockSearch } from './mock';
import { signRequest } from './sign';
import { BEST_PREFIX, GOLDBOX_KEY } from './keys';

const HOST = 'https://api-gateway.coupang.com';

export class CoupangError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'CoupangError';
    this.status = status;
  }
}

export function hasCoupangKeys(): boolean {
  return Boolean(process.env.COUPANG_ACCESS_KEY && process.env.COUPANG_SECRET_KEY);
}

type RawProduct = {
  productId?: number | string;
  productName?: string;
  productPrice?: number;
  productImage?: string;
  productUrl?: string;
  isRocket?: boolean;
  rank?: number;
};

/** 상품 목록. landingUrl은 쿠팡 검색 결과 전체로 가는 파트너스 링크 */
export type SearchList = Product[] & { landingUrl?: string };

/**
 * 쿠팡은 검색 API 시간당 사용 횟수를 넘기면 rCode 403으로 알려 주고,
 * 초과가 3회 쌓이면 파트너스 이용을 제한한다. 한 번 알려 오면 그 시각까지 아예 부르지 않는다.
 */
const g = globalThis as Record<string, unknown>;
export function coupangBlockedUntil(): number {
  return (g.__coupangBlockedUntil as number | undefined) ?? 0;
}
export function blockFromMessage(message: string, now = Date.now()): number {
  const m = message.match(/(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})/);
  // 시간대 표기가 없어 한국 시각인지 UTC인지 알 수 없다. 더 늦은 쪽(UTC)으로 읽어 안전하게 쉰다
  const parsed = m ? Date.parse(m[1] + 'Z') : NaN;
  // 시각을 못 읽으면 1시간 쉰다
  return Number.isFinite(parsed) && parsed > now ? parsed : now + 60 * 60 * 1000;
}
export function isLimitMessage(rCode: string | undefined, message: string): boolean {
  return rCode === '403' || /사용 횟수|초과/.test(message);
}

const API = '/v2/providers/affiliate_open_api/apis/openapi/v1';

/**
 * 쿠팡 카테고리 코드 (파트너스 카테고리 베스트 API).
 * 한 번에 최대 100개를 주므로, 검색(10개)보다 훨씬 적은 호출로 많은 상품을 모을 수 있다.
 */
export const BEST_CATEGORIES: Record<number, string> = {
  1010: '뷰티',
  1012: '식품 (신선식품·생수)',
  1013: '주방용품',
  1014: '출산·유아동 (실제 응답 기준)',
  1016: '가전디지털',
  1024: '확인 필요 (식품이 옴)',
};

type Body = {
  rCode?: string;
  rMessage?: string;
  data?: RawProduct[] | { landingUrl?: string; productData?: RawProduct[] };
};

/** 서명해서 쿠팡을 한 번 부른다. 한도 초과를 알려 오면 그 시각까지 막아 둔다 */
async function callCoupang(pathWithQuery: string): Promise<Body> {
  if (Date.now() < coupangBlockedUntil()) {
    throw new CoupangError('쿠팡 한도 초과로 잠시 쉬는 중');
  }
  const authorization = signRequest(
    'GET',
    pathWithQuery,
    process.env.COUPANG_ACCESS_KEY as string,
    process.env.COUPANG_SECRET_KEY as string,
  );

  let res: Response;
  try {
    res = await fetch(HOST + pathWithQuery, {
      method: 'GET',
      headers: { Authorization: authorization, 'Content-Type': 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    });
  } catch (e) {
    throw new CoupangError(`쿠팡 요청 실패: ${(e as Error).message}`);
  }

  // 한도 초과는 HTTP 오류 코드로 올 수도 있어 본문을 먼저 읽어 본다
  let body: Body = {};
  try {
    body = await res.json();
  } catch {
    if (!res.ok) throw new CoupangError(`쿠팡 응답 오류 ${res.status}`, res.status);
    throw new CoupangError('쿠팡 응답을 읽을 수 없음');
  }
  const failed = !res.ok || (body.rCode !== undefined && body.rCode !== '0');
  if (failed) {
    const message = body.rMessage ?? '';
    if (res.status === 429 || isLimitMessage(body.rCode, message)) {
      g.__coupangBlockedUntil = blockFromMessage(message);
      console.error('[coupang] 한도 초과. 다시 부를 수 있는 시각:', new Date(coupangBlockedUntil()).toISOString());
    }
    throw new CoupangError(`쿠팡 오류 ${body.rCode ?? res.status}: ${message}`, res.status);
  }
  return body;
}

function toProducts(list: RawProduct[], withRank = false): SearchList {
  return list.map((p, i) => ({
    id: String(p.productId ?? ''),
    name: p.productName ?? '',
    price: Number(p.productPrice ?? 0),
    image: p.productImage ?? '',
    url: p.productUrl ?? '',
    isRocket: Boolean(p.isRocket),
    ...(withRank ? { best: Number(p.rank ?? i + 1) } : {}),
  }));
}

function productArray(body: Body): RawProduct[] {
  const d = body.data;
  if (Array.isArray(d)) return d;
  return d?.productData ?? [];
}

/** 쿠팡에서 상품을 검색한다 (한 번에 최대 10개). 키가 없으면 가짜 상품을 돌려준다 */
export async function searchProducts(keyword: string, limit = 10): Promise<SearchList> {
  if (!hasCoupangKeys()) return mockSearch(keyword);
  const body = await callCoupang(`${API}/products/search?keyword=${encodeURIComponent(keyword)}&limit=${limit}`);
  const out = toProducts(productArray(body));
  if (!Array.isArray(body.data)) out.landingUrl = body.data?.landingUrl;
  return out;
}

/** 카테고리 베스트 상품 (한 번에 최대 100개, 순위 포함) */
export async function bestCategoryProducts(categoryId: number, limit = 100): Promise<SearchList> {
  if (!hasCoupangKeys()) return [];
  const body = await callCoupang(`${API}/products/bestcategories/${categoryId}?limit=${limit}&imageSize=512x512`);
  return toProducts(productArray(body), true);
}

/** 골드박스: 쿠팡이 매일 오전 7시 30분에 바꾸는 오늘의 초특가 */
export async function goldboxProducts(): Promise<SearchList> {
  if (!hasCoupangKeys()) return [];
  const body = await callCoupang(`${API}/products/goldbox?imageSize=512x512`);
  return toProducts(productArray(body), true);
}

/** 저장본 키에 따라 알맞은 API를 부른다: "best:1016", "goldbox", 그 밖은 검색어 */
export async function fetchByKey(key: string): Promise<SearchList> {
  if (key === GOLDBOX_KEY) return goldboxProducts();
  if (key.startsWith(BEST_PREFIX)) return bestCategoryProducts(Number(key.slice(BEST_PREFIX.length)));
  return searchProducts(key);
}
