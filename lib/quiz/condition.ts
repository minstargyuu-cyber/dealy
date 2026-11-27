import type { Question } from './types';

/**
 * 새 제품이 아닌 상품(중고·전시·리퍼·렌탈)을 상품명으로 알아본다.
 * 쿠팡 API는 상품 상태를 주지 않으므로 이름에 적힌 말로만 판단한다.
 * '리퍼블릭'(네이처리퍼블릭), '10대여자' 같은 말에 걸리지 않게 정규식으로 쓴다.
 */
const USED_RE = /중고|전시|진열|리퍼(?!블릭)|렌탈|렌털|대여(?!자)|반품|[abs]{1,2}급|사용감|리뉴얼/i;

/** 디지털 기기용: '리뉴얼'은 화장품에서 "새 포장"이라는 뜻이라 디지털에서만 중고로 본다 */
export function isUsed(name: string): boolean {
  return USED_RE.test(name);
}

/** 화장품·식품까지 섞인 목록용 ('리뉴얼'은 새 제품) */
export function isUsedGeneral(name: string): boolean {
  return USED_RE.test(name.replace(/리뉴얼/g, ''));
}

/**
 * 중고·전시 상품을 믿고 보여 줄 판매처.
 * 이름에 판매처가 적힌 큰 전문 업체이거나, 로켓배송(쿠팡이 직접 파는 상품)이면 믿을 만한 곳으로 본다.
 * 개인·소규모 판매자의 중고는 상태가 제각각이라 보여 주지 않는다.
 */
export const TRUSTED_USED_SELLERS = ['전시몰', '리퍼코리아', '공인리퍼', '공식리퍼', '공식 리퍼', '공인 리퍼', '반품마켓', '애플 인증', '삼성전자 리퍼', 'LG전자 리퍼'];

export function isTrustedUsed(p: { name: string; isRocket?: boolean }): boolean {
  if (!isUsed(p.name)) return false;
  if (p.isRocket) return true;
  const name = p.name.toLowerCase();
  return TRUSTED_USED_SELLERS.some((s) => name.includes(s.toLowerCase()));
}

/** 상품 상태 질문 (노트북·모니터·태블릿·워치). 첫 질문으로 둔다 */
export function conditionQuestion(newAvoid: string[] = []): Question {
  return {
    id: 'cond',
    exclusive: true,
    text: '새 제품을 찾으세요, 중고도 괜찮으세요?',
    hint: '중고·전시·리퍼 상품은 전시몰, 리퍼코리아처럼 큰 전문 업체나 쿠팡이 직접 파는 것만 보여 드려요.',
    priority: 1,
    fallback: 'new',
    options: [
      { value: 'new', label: '새 제품만', condition: 'new', avoid: newAvoid.length ? newAvoid : undefined, reason: '새 제품' },
      {
        value: 'used',
        label: '중고 · 전시 · 리퍼도 좋아요 (더 저렴하게)',
        keyword: '리퍼',
        condition: 'used',
        reason: '믿을 만한 판매처의 중고·전시 상품',
      },
    ],
  };
}
