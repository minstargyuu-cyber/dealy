/**
 * 서버가 켜져 있는 동안 10분마다 쿠팡 저장본 갱신을 시도한다.
 * 한도(어느 60분 안에도 17회)는 /api/refresh 쪽에서 지키므로, 자주 불러도 한도를 넘지 않고
 * 비는 만큼만 바로 채운다. (한 시간마다 부르면 몇 초 차이로 한도가 덜 비어 3번만 받는 일이 생겼다)
 * 끄려면 .env.local 에 AUTO_REFRESH=off 를 넣는다. (Vercel 같은 서버리스에서는 Cron 을 쓴다)
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.AUTO_REFRESH === 'off') return;
  const g = globalThis as Record<string, unknown>;
  if (g.__autoRefresh) return;

  const port = process.env.PORT ?? '3000';
  const run = async () => {
    try {
      const headers: Record<string, string> = {};
      if (process.env.CRON_SECRET) headers.authorization = `Bearer ${process.env.CRON_SECRET}`;
      await fetch(`http://127.0.0.1:${port}/api/refresh`, { headers, cache: 'no-store' });
    } catch (e) {
      console.error('[auto-refresh] 실패', (e as Error).message);
    }
  };
  g.__autoRefresh = setInterval(run, 10 * 60 * 1000);
  // 서버가 다 뜬 뒤 한 번
  setTimeout(run, 60 * 1000);
}
