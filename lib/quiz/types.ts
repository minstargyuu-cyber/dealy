export type Category = 'beauty' | 'home' | 'gift' | 'health' | 'digital';

export type Option = {
  value: string;
  label: string;
  /** 쿠팡 검색어에 붙일 조각. 없으면 검색어에 영향 없음 */
  keyword?: string;
  /** 상품 이름에 이 중 하나가 있으면 이 조건에 맞는 상품으로 본다 (없으면 keyword의 각 단어) */
  match?: string[];
  /** 상품 이름에 이 중 하나가 있으면 이 답변과 어긋나므로 제외 */
  avoid?: string[];
  /** 상품 이름에 이 중 하나는 꼭 있어야 한다 (예: 3살 미만 선물은 아기·유아용이라고 적힌 것만) */
  need?: string[];
  /**
   * 브랜드·제품 이름 답변. 이 말만으로도 따로 검색해 받아 둔다.
   * "애플워치 스마트워치"처럼 품목을 붙여 검색하면 쿠팡이 무명 저가품을 주지만,
   * "애플워치"만으로 검색하면 실제 애플워치가 나온다 (2026-11-26 실제 응답 확인).
   */
  solo?: boolean;
  /** 예산 질문에서만 사용 [최소, 최대] 원 */
  priceRange?: [number, number];
  /** "왜 골랐는지" 문장에 들어갈 표현 */
  reason?: string;
  /** 상품 상태 조건. new: 중고·전시·리퍼 제외 / used: 믿을 만한 판매처의 중고·전시·리퍼만 (lib/quiz/condition.ts) */
  condition?: 'new' | 'used';
  /**
   * 앞 질문을 이렇게 답한 사람에게는 이 답을 보여 주지 않는다.
   * 실제로 그런 상품이 없는 조합을 고르게 두면, 조건에 안 맞는 상품을 보여 주게 된다.
   * (예: 애플워치를 고른 사람에게 "20만 원 이하"는 없는 선택지다 — 2026-11-27 실제 재고 확인)
   */
  hideWhen?: { question: string; is: string[] }[];
};

export type Question = {
  id: string;
  text: string;
  hint?: string;
  options: Option[];
  /** 답변끼리 서로 배타적인 질문. 다른 답변에 해당하는 상품은 순위를 낮춘다 */
  exclusive?: boolean;
  /** 클수록 중요한 조건. 상품이 부족하면 작은 것부터 검색어에서 뺀다 */
  priority: number;
  /** 주소에 이 답이 없을 때 쓸 답 (질문을 나중에 추가해 예전 주소가 깨지지 않게) */
  fallback?: string;
};

export type Item = {
  slug: string;
  category: Category;
  name: string;
  tagline: string;
  baseKeyword: string;
  /** 상품 이름에 이 중 하나는 들어 있어야 한다 */
  mustInclude: string[];
  /** 상품 이름에 이 중 하나라도 있으면 제외 */
  exclude: string[];
  /**
   * 질문 답변에서 만들어지지 않는 추가 검색어. 후보가 너무 적은 품목에 쓴다.
   * 쿠팡은 "종합비타민"으로는 2개밖에 주지 않지만 "멀티비타민"으로는 다르게 준다 (2026-11-27 확인)
   */
  extraKeywords?: string[];
  questions: Question[];
  guide: { title: string; body: string[] };
  /** 받는 분의 성별을 짐작해 고른 품목이면, 반대쪽 품목으로 바로 바꾸는 안내 */
  alt?: { slug: string; ask: string; label: string };
  /**
   * 질문지 맨 앞에서 받는 분을 골라 다른 품목 질문지로 이어지게 한다 (예: 남성분 / 여성분).
   * 카드는 하나만 보이고, 고른 쪽의 질문이 이어서 나온다.
   */
  choose?: { text: string; hint?: string; options: { label: string; slug: string }[] };
  /** 분류 목록에 따로 카드를 띄우지 않는 품목 (choose로만 들어온다) */
  hidden?: boolean;
};

export type Answers = Record<string, string>;

export const CATEGORIES: Record<Category, { name: string; description: string }> = {
  beauty: {
    name: '스킨케어 · 화장품',
    description: '피부 타입과 고민에 맞는 제품을 찾아 드려요.',
  },
  home: {
    name: '주방 · 생활가전',
    description: '가족 수와 쓰임새에 맞는 가전을 골라 드려요.',
  },
  gift: {
    name: '선물',
    description: '받는 분과 상황, 예산에 맞는 선물을 골라 드려요.',
  },
  health: {
    name: '건강 · 헬스',
    description: '영양제부터 단백질 보충제, 홈트 기구까지 쓰임새에 맞게 골라 드려요.',
  },
  digital: {
    name: '노트북 · 게이밍',
    description: '쓰임새와 게임 스타일에 맞는 노트북과 게이밍 기기를 골라 드려요.',
  },
};
