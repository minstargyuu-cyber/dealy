/** 브랜드 이름. 여기 한 곳만 바꾸면 전체에 반영됩니다. */
export const SITE_NAME = 'DEALY.';
export const SITE_TAGLINE = '좋은 가격에는 이유가 있다';
/**
 * 사이트 주소. 사이트맵, robots.txt, 공유 이미지(metadataBase)가 이 값을 쓴다.
 *
 * 기본값이 진짜 주소다. Cloudflare 에 변수를 따로 넣지 않아도 되고, 넣는 것을 잊어서
 * 사이트맵이 localhost 를 가리키는 일도 없다 (첫 배포 때 실제로 그랬다).
 * 내 컴퓨터에서는 .env.local 의 NEXT_PUBLIC_SITE_URL 이 이 값을 덮는다.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dealy.minstargyuu.workers.dev'
).replace(/\/$/, '');

/**
 * 링크를 공유할 때 뜨는 그림.
 * 카카오톡은 **이미지 주소를 기준으로** 미리보기를 보관하고 메타데이터 캐시를 지워도 그림은 남는다.
 * 그래서 디자인을 바꾸면 파일 이름 뒤 숫자를 올려야 한다 (og-1 → og-2). public/share/읽어주세요.md 참고
 */
export const OG_IMAGE = '/share/og-4.jpg';
export const OG_IMAGE_ALT = 'DEALY. — 좋은 가격에는 이유가 있다. AI가 찾고 분석하는 더 똑똑한 쇼핑';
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

/**
 * 문의받을 메일 주소. 비어 있으면 소개·개인정보처리방침에서 연락처 칸을 아예 빼고,
 * "준비 중" 같은 말도 쓰지 않는다. 주소가 정해지면 여기 한 줄만 채우면 된다.
 *
 * 개인정보처리방침은 보통 연락받을 곳을 요구하므로, 비워 둔 동안은 형식 요건을 덜 갖춘
 * 상태라는 점을 알고 있어야 한다.
 */
export const CONTACT_EMAIL = '';

/**
 * Cloudflare Web Analytics 의 사이트 토큰. 비어 있으면 집계 조각을 아예 붙이지 않는다.
 *
 * 받는 곳: Cloudflare 대시보드 → Analytics & Logs → Web Analytics → Add a site 에
 * dealy.minstargyuu.workers.dev 를 넣으면 나오는 토큰(32자리)을 여기 적는다.
 *
 * 비밀이 아니다. 방문자에게 내려가는 화면에 그대로 박히는 값이라 숨길 수가 없다.
 * 쿠키를 쓰지 않아 동의 창이 필요 없고, 이 사실은 개인정보처리방침에 적어 두었다.
 */
export const ANALYTICS_TOKEN = '';

/**
 * 구글 서치콘솔 소유권 확인 표식. 이 사이트가 우리 것임을 구글에 증명하는 값이다.
 *
 * 비밀이 아니다. 방문자에게 내려가는 화면의 <head> 에 그대로 박히는 값이고,
 * 애초에 그러라고 받은 값이다.
 *
 * **지우면 안 된다.** 구글은 확인 뒤에도 이 표식이 그대로 있는지 가끔 다시 본다.
 * 사라져 있으면 소유권이 풀리고, 색인 자료도 같이 끊긴다.
 * 받은 곳: 서치콘솔 → 속성 추가 → URL 접두어 → 소유권 확인 → HTML 태그 (2026-12-29)
 *
 * public/googledb4024c2e0a0c666.html 은 같은 일을 하는 파일 방식이다. 받아 둔 김에 넣었지만
 * **이쪽에 기대면 안 된다.** Cloudflare 가 .html 을 떼고 /googledb4024c2e0a0c666 로 307
 * 전달해 버려서, 구글이 요구하는 주소 그대로 열리지는 않는다. 확인된 방법은 위 메타태그뿐이다.
 */
export const GOOGLE_SITE_VERIFICATION = 'BvJNI2bLBkHTs6bZL6uNILpoxosRaQ-K5XAN8dwuCqE';

/**
 * 네이버 서치어드바이저 소유권 확인 표식. 구글과 똑같은 일을 네이버 쪽에서 한다.
 *
 * 비어 있으면 표식을 아예 붙이지 않는다. 그래야 네이버에 등록하지 않은 동안
 * 빈 메타태그가 화면에 남지 않는다.
 *
 * 받은 곳: searchadvisor.naver.com → 웹마스터도구 → 사이트 등록 → 사이트 소유확인 →
 * HTML 태그 (2026-12-30). 아래는 그 값이다. 다시 받을 일이 생기면 같은 길로 간다:
 * https://dealy.minstargyuu.workers.dev/ 를 넣고, 사이트 소유확인 → **HTML 태그** 를 고르면
 * 나오는 content 값(따옴표 안쪽만)을 여기 적는다. 그다음 배포하고 나서 확인 버튼을 누른다.
 *
 * **HTML 파일 업로드 방식은 고르지 말 것.** Cloudflare 가 .html 을 떼고 307 로 전달해서
 * 네이버가 요구하는 주소 그대로 열리지 않는다. 구글에서 같은 문제를 이미 확인했다.
 *
 * 비밀이 아니고, 확인된 뒤에도 **지우면 안 된다.** [[GOOGLE_SITE_VERIFICATION]] 과 같다.
 */
export const NAVER_SITE_VERIFICATION = 'c1b8f12e5420967c624c5162a3a755013789509b';
