import { lookupSaved, SAVED_LOOKUP_MAX } from '@/lib/saved/lookup';
import { countSaves } from '@/lib/saved/stats';

export const dynamic = 'force-dynamic';

/** 본문 상한. 상품 id 100개면 2KB 안쪽이라 넉넉하다 */
const MAX_BODY = 32 * 1024;

/**
 * 담아둔 상품의 "지금"을 돌려준다.
 *
 * 담은 목록은 그 사람 브라우저에만 있으므로 화면이 id 들을 보내 온다.
 * 우리는 저장해 둔 파일만 읽는다 (쿠팡 API 를 부르지 않는다).
 * 같은 요청에서 상품별로 담긴 횟수를 센다 — 누가 담았는지는 저장하지 않는다.
 */
export async function POST(request: Request) {
  try {
    const text = (await request.text()).slice(0, MAX_BODY);
    const body = JSON.parse(text) as { ids?: unknown };
    const ids = Array.isArray(body.ids)
      ? body.ids.filter((v): v is string => typeof v === 'string').slice(0, SAVED_LOOKUP_MAX)
      : [];
    if (ids.length === 0) return Response.json({ items: [] });

    const items = lookupSaved(ids);
    countSaves(ids, Date.now());
    return Response.json({ items });
  } catch {
    return Response.json({ items: [] });
  }
}
