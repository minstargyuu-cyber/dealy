/**
 * 골드박스 시각 계산. 파일을 읽지 않는 순수 함수라 브라우저(카운트다운)에서도 쓴다.
 */
const DAY = 24 * 60 * 60 * 1000;
const KST = 9 * 60 * 60 * 1000;
/** 쿠팡 골드박스가 바뀌는 한국 시각 07:30 */
const GOLDBOX_KST_MIN = 7 * 60 + 30;

/** 가장 최근에 지나간 한국 시각 07:30 (ms) */
function lastChange(now: number): number {
  const today = Math.floor((now + KST) / DAY) * DAY - KST + GOLDBOX_KST_MIN * 60 * 1000;
  return today <= now ? today : today - DAY;
}

/** 다음 골드박스 교체 시각 (ms). 정각이면 다음 날 */
export function nextGoldboxChange(now: number): number {
  return lastChange(now) + DAY;
}

/** 가장 최근 07:30 이후에 받은 특가면 오늘 것 */
export function isGoldboxFresh(checkedAt: number | undefined, now: number): boolean {
  return checkedAt !== undefined && checkedAt >= lastChange(now);
}
