import { getItem } from '@/lib/quiz';

/** [쿠팡에서 보기] 클릭 기록. 서버 로그에 한 줄씩 남는다 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const slug = String(body.slug ?? '');
    if (getItem(slug) || slug === 'goldbox') {
      console.log(
        JSON.stringify({
          type: 'click',
          at: new Date().toISOString(),
          slug,
          productId: String(body.productId ?? '').slice(0, 40),
          rank: Number(body.rank) || 0,
          query: String(body.query ?? '').slice(0, 200),
        }),
      );
    }
  } catch {
    /* 잘못된 요청은 조용히 무시 */
  }
  return new Response(null, { status: 204 });
}
