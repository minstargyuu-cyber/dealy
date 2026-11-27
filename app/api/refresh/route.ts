import { runRefresh } from '@/lib/coupang/run-refresh';

export const dynamic = 'force-dynamic';

/**
 * 쿠팡 저장본 갱신. 시간마다 한 번 부르면 된다 (배포 후에는 Vercel Cron 등).
 * 배포 환경에서는 CRON_SECRET 이 맞아야 실행된다. 내 컴퓨터(개발 서버)에서는 비밀값 없이도 실행된다.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get('authorization');
  const allowed = secret ? auth === `Bearer ${secret}` : process.env.NODE_ENV !== 'production';
  if (!allowed) return Response.json({ error: 'forbidden' }, { status: 403 });
  return Response.json(await runRefresh());
}
