/** 브랜드 이름. 여기 한 곳만 바꾸면 전체에 반영됩니다. */
export const SITE_NAME = 'DEALY.';
export const SITE_TAGLINE = '좋은 가격에는 이유가 있다';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
/** 한국 시각으로 '오후 2:35' 형태 (서버 언어 설정과 무관하게 같은 결과) */
/** 한국 시각으로 표시한다. 미리 받아 둔 가격은 오래될 수 있어, 오늘이 아니면 날짜를 붙인다 */
export function formatKoreanTime(ms: number, now = Date.now()): string {
  const kst = new Date(ms + 9 * 60 * 60 * 1000);
  const today = new Date(now + 9 * 60 * 60 * 1000);
  const h = kst.getUTCHours();
  const m = String(kst.getUTCMinutes()).padStart(2, '0');
  const time = `${h < 12 ? '오전' : '오후'} ${h % 12 === 0 ? 12 : h % 12}:${m}`;
  const sameDay = kst.toISOString().slice(0, 10) === today.toISOString().slice(0, 10);
  return sameDay ? time : `${kst.getUTCMonth() + 1}월 ${kst.getUTCDate()}일 ${time}`;
}

export const DISCLOSURE =
  '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.';
