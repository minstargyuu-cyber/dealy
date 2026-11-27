/**
 * 장보기 분류. 쿠팡은 분류를 주지 않으므로 상품 이름으로 나눈다.
 * 이름 일부만 보고 나누면 엉뚱한 것이 섞인다 (2026-11-27 실제 응답 확인):
 *  - "바나나맛우유"가 과일로, "우유식빵"이 유제품으로
 *  - "김밥단무지", "맛김치"가 '김' 한 글자에 걸려 쌀·간편식으로
 * 그래서 분류마다 "이건 아니다" 목록(not)을 같이 둔다.
 */
export type GroceryGroup = {
  key: string;
  label: string;
  /** 이름에 이 중 하나가 있으면 이 분류 */
  words: string[];
  /** 그래도 이 중 하나가 있으면 뺀다 */
  not?: string[];
};

/** 가공식품·음료처럼 신선식품이 아닌 것을 가리키는 말 */
const DRINK = ['우유', '주스', '음료', '에이드', '라떼', '스무디'];
const PROCESSED = ['식빵', '빵', '과자', '케이크', '쿠키', '젤리', '사탕', '초콜릿', '아이스크림', '시리얼'];

export const GROCERY_GROUPS: GroceryGroup[] = [
  {
    key: 'egg',
    label: '달걀',
    // '란' 한 글자만 보면 엉뚱한 상품이 걸리므로 달걀을 가리키는 말만 쓴다
    words: ['달걀', '계란', '대란', '특란', '왕란', '중란', '소란', '구운란', '훈제란', '메추리알'],
    not: [...PROCESSED, '과자', '빵'],
  },
  {
    key: 'milk',
    label: '우유·유제품',
    words: ['우유', '요거트', '요구르트', '치즈', '버터', '생크림'],
    not: [...PROCESSED, '비누', '바디', '세제'],
  },
  {
    key: 'veg',
    label: '채소',
    words: [
      '국내산 무', '세척무', '흙무', '양파', '당근', '고추', '마늘', '배추', '대파', '파프리카',
      '버섯', '감자', '고구마', '상추', '오이', '토마토', '채소', '시금치', '애호박', '브로콜리',
    ],
    not: [...DRINK, ...PROCESSED, '김치', '장아찌', '단무지', '분말', '가루', '통조림', '소스', '즙'],
  },
  {
    key: 'fruit',
    label: '과일',
    words: ['사과', '귤', '바나나', '딸기', '신고배', '포도', '감귤', '과일', '오렌지', '키위', '참외', '수박', '망고'],
    // "바나나맛우유", "사과주스", "사과식초"가 과일로 걸리던 것을 막는다
    not: [...DRINK, ...PROCESSED, '식초', '잼', '쨈', '칩', '말랭이', '건조', '향', '농축'],
  },
  {
    key: 'meal',
    label: '쌀·간편식',
    // '김' 한 글자는 김치·김밥단무지까지 걸리므로 김 제품을 가리키는 말만 쓴다
    words: ['쌀', '햇반', '흰밥', '즉석밥', '라면', '두부', '조미김', '재래김', '식탁김', '도시락김', '김자반', '곱창김'],
    not: ['김치', '단무지', '쌀과자', '쌀강정', '누룽지칩'],
  },
  {
    key: 'water',
    label: '생수·음료',
    words: ['생수', '삼다수', '탄산수', '음료', '주스', '워터'],
    not: ['정수기', '필터', '텀블러', '물병'],
  },
];

/** 이 상품이 그 분류에 드는가 */
export function inGroup(name: string, group: GroceryGroup): boolean {
  if (group.not?.some((w) => name.includes(w))) return false;
  return group.words.some((w) => name.includes(w));
}

/** 분류를 고르지 않았으면 전체 */
export function filterGrocery<T extends { name: string }>(items: T[], group?: GroceryGroup): T[] {
  return group ? items.filter((p) => inGroup(p.name, group)) : items;
}
