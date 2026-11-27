/** 답(value)별 문구: { 질문 id: { 답 value: 문구 } } */
export type ByAnswer = Record<string, Record<string, string>>;

/**
 * 공식 자료를 미리 읽고 확인해 둔 상품.
 * 가격·링크·사진은 여기 두지 않고 쿠팡에서 실시간으로 받는다.
 */
export type Pick = {
  id: string;
  /** 어느 품목(slug)의 상품인지 */
  item: string;
  brand: string;
  name: string;
  /** 쿠팡에서 이 상품을 찾을 검색어 */
  search: string;
  /** 쿠팡 상품명에 모두 들어 있어야 하는 단어 (띄어쓰기 무시) */
  must: string[];
  /** 쿠팡 상품명에 있으면 안 되는 단어 (세트, 리필, 다른 라인 등) */
  not?: string[];
  /** 질문별로 이 상품이 잘 맞는 답. 적지 않은 질문은 점수에 영향이 없다 */
  fits: Record<string, string[]>;
  /** 이 답을 고른 방문자에게는 권하지 않는다 */
  avoid?: Record<string, string[]>;
  /** 확인된 사실 (성분, 제형, 스펙) */
  facts: string[];
  /** 방문자의 답에 맞춰 보여 줄 한 줄 설명 */
  pitch: ByAnswer;
  /** 특정 답을 고른 방문자에게만 보여 줄 주의 */
  warn?: ByAnswer;
  /** 누구에게나 보여 줄 "이런 분께는 덜 맞아요" */
  caution: string[];
  /** 쓰는 사람들이 많이 말하는 점 (후기 문장을 옮기지 않고 요약) */
  voices?: string[];
  source: { label: string; url: string };
  /** 확인한 날짜 (YYYY-MM-DD) */
  checked: string;
};
