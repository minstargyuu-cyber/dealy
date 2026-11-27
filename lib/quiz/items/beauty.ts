import type { Item, Question } from '../types';

const skin = (priority: number): Question => ({
  id: 'skin',
  text: '피부가 어떤 편이세요?',
  hint: '세안 후 아무것도 바르지 않았을 때를 떠올려 보세요.',
  priority,
  options: [
    { value: 'dry', label: '당기고 건조해요', keyword: '건성', match: ['건성', '건조', '속건조', '속당김'], reason: '건성 피부' },
    { value: 'oily', label: '금방 번들거려요', keyword: '지성', match: ['지성', '피지', '유분', '노세범'], reason: '지성 피부' },
    { value: 'combo', label: '이마와 코만 번들거려요', keyword: '복합성', match: ['복합성', '수부지', '유수분'], reason: '복합성 피부' },
    { value: 'sensitive', label: '쉽게 붉어지고 예민해요', keyword: '민감성', match: ['민감', '저자극', '순한', '시카', '진정', '마일드'], reason: '민감한 피부' },
  ],
});

const budget = (low: number, high: number): Question => ({
  id: 'budget',
  text: '예산은 어느 정도로 생각하세요?',
  priority: 0,
  options: [
    {
      value: 'low',
      label: `${won(low)} 이하`,
      priceRange: [1, low],
      reason: `${won(low)} 이하`,
    },
    {
      value: 'mid',
      label: `${won(low)} ~ ${won(high)}`,
      priceRange: [low, high],
      reason: `${won(low)}~${won(high)}`,
    },
    {
      value: 'high',
      label: `${won(high)} 이상`,
      priceRange: [high, 10_000_000],
      reason: `${won(high)} 이상`,
    },
  ],
});

export function won(n: number): string {
  if (n >= 10_000) {
    const man = Math.floor(n / 10_000);
    const rest = n % 10_000;
    return rest ? `${man}만 ${rest / 1000}천 원` : `${man}만 원`;
  }
  return `${n.toLocaleString('ko-KR')}원`;
}

export const budgetQuestion = budget;

/**
 * 예산 질문에서, 앞 답변에 따라 실제로 상품이 없는 구간을 숨긴다.
 * 예: 애플워치를 고른 사람에게 "20만 원 이하"는 보여 주지 않는다.
 */
export function hideBudget(
  question: Question,
  rules: Partial<Record<'low' | 'mid' | 'high', string[]>>,
  dependsOn = 'phone',
): Question {
  return {
    ...question,
    options: question.options.map((o) => {
      const is = rules[o.value as 'low' | 'mid' | 'high'];
      return is && is.length > 0 ? { ...o, hideWhen: [{ question: dependsOn, is }] } : o;
    }),
  };
}

const ACCESSORY = ['파우치', '케이스', '샘플', '공병', '용기', '증정', '체험'];

export const beautyItems: Item[] = [
  {
    slug: 'suncream',
    category: 'beauty',
    name: '선크림',
    tagline: '매일 바르는 만큼, 내 피부에 맞게',
    baseKeyword: '선크림',
    mustInclude: ['선크림', '썬크림', '선스크린', '선블록', '선로션', '선에센스', '선젤', '선세럼'],
    exclude: ACCESSORY,
    questions: [
      skin(3),
      {
        id: 'finish',
        exclusive: true,
        text: '바른 뒤 어떤 마무리가 좋으세요?',
        priority: 2,
        options: [
          { value: 'moist', label: '촉촉하고 윤기 있게', keyword: '촉촉', match: ['촉촉', '수분', '에센스', '물광', '모이스처', '모이스쳐'], reason: '촉촉한 마무리' },
          { value: 'matte', label: '보송하고 산뜻하게', keyword: '보송', match: ['보송', '산뜻', '프레쉬', '프레시', '매트', '노세범'], reason: '보송한 마무리' },
          { value: 'toneup', label: '피부 톤이 화사해 보이게', keyword: '톤업', reason: '톤업 효과' },
        ],
      },
      {
        id: 'type',
        text: '성분에서 더 중요한 쪽은요?',
        hint: '무기자차는 순한 대신 하얗게 뜰 수 있고, 유기자차는 발림이 가볍습니다.',
        priority: 1,
        options: [
          { value: 'mineral', label: '자극 없이 순한 것', keyword: '무기자차', match: ['무기자차', '징크', '마일드', '순한', '저자극'], reason: '순한 무기자차' },
          { value: 'chemical', label: '하얗게 뜨지 않는 것', keyword: '유기자차', match: ['유기자차', '백탁없는', '에센스', '젤'], reason: '백탁 없는 유기자차' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      {
        id: 'where',
        text: '주로 언제 바르세요?',
        hint: '땀이나 물에 닿는 날이 많으면 잘 지워지지 않는 제품이 필요해요.',
        priority: 1,
        options: [
          { value: 'daily', label: '출근하고 일상생활할 때' },
          { value: 'outdoor', label: '골프 · 등산 · 운동처럼 야외에서 오래', keyword: '워터프루프', match: ['워터프루프', '방수', '스포츠', '아웃도어', '골프'], reason: '야외활동·운동용' },
        ],
      },
      budget(15_000, 30_000),
    ],
    guide: {
      title: '선크림, 무엇을 보고 골라야 할까요',
      body: [
        '선크림은 사계절 내내 바르는 제품이라 기능보다 "매일 손이 가는가"가 더 중요합니다. 아무리 차단 지수가 높아도 답답해서 덜 바르게 되면 효과가 떨어집니다.',
        '건조한 피부라면 촉촉한 크림이나 에센스 제형을, 번들거림이 고민이라면 보송하게 마무리되는 제형을 고르세요. 피부가 예민하다면 무기자차 제품이 자극이 적은 편입니다.',
        '아래 질문 네 가지에 답하시면 조건에 맞는 제품을 바로 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'serum',
    category: 'beauty',
    name: '세럼 · 앰플',
    tagline: '지금 피부 고민 하나에 집중해서',
    baseKeyword: '세럼',
    mustInclude: ['세럼', '앰플', '에센스'],
    exclude: [...ACCESSORY, '헤어', '두피', '바디', '립'],
    questions: [
      {
        id: 'concern',
        text: '요즘 가장 신경 쓰이는 피부 고민은요?',
        hint: '여러 개라면 가장 먼저 해결하고 싶은 하나만 골라 주세요. 그 고민에 맞는 성분부터 찾아 드려요.',
        priority: 3,
        options: [
          { value: 'wrinkle', label: '주름과 탄력', keyword: '주름 탄력', match: ['주름', '탄력', '콜라겐', '레티놀', '레티날', '펩타이드', '리프팅', '퍼밍'], reason: '주름·탄력 관리' },
          { value: 'tone', label: '잡티와 칙칙한 톤', keyword: '미백', match: ['미백', '잡티', '기미', '비타민', '브라이트닝', '나이아신'], reason: '잡티·톤 관리' },
          { value: 'moisture', label: '속당김과 건조함', keyword: '수분', match: ['수분', '히알루론', '보습'], reason: '수분 보충' },
          { value: 'calm', label: '붉은기와 트러블', keyword: '진정', match: ['진정', '시카', '병풀', '어성초', '티트리', '수딩'], reason: '진정 관리' },
        ],
      },
      skin(2),
      {
        id: 'texture',
        text: '어떤 사용감을 좋아하세요?',
        priority: 1,
        options: [
          { value: 'light', label: '물처럼 가볍게 스며드는', keyword: '산뜻', match: ['산뜻', '워터', '가벼운', '수분'], reason: '가벼운 사용감' },
          { value: 'rich', label: '쫀쫀하고 영양감 있는', keyword: '고영양', match: ['영양', '리치', '오일', '농축'], reason: '영양감 있는 사용감' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      budget(20_000, 40_000),
    ],
    guide: {
      title: '세럼과 앰플, 내 고민에 맞는 한 병',
      body: [
        '세럼은 한 번에 여러 가지를 해결하려 하기보다 지금 가장 신경 쓰이는 고민 하나에 맞추는 편이 만족도가 높습니다.',
        '주름과 탄력이 고민이면 탄력 기능성 제품을, 잡티가 고민이면 미백 기능성 제품을, 속당김이 심하면 수분 위주의 제품을 고르세요.',
        '질문에 답하시면 고민과 피부 타입, 예산에 맞는 제품을 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'cream',
    category: 'beauty',
    name: '크림',
    tagline: '스킨케어의 마지막 단계를 든든하게',
    baseKeyword: '크림',
    mustInclude: ['크림'],
    exclude: [
      ...ACCESSORY, '선크림', '썬크림', '핸드', '바디', '풋', '클렌징', '비비', '씨씨', 'BB', 'CC',
      '헤어', '아이크림', '넥크림', '염색', '면도', '제모',
    ],
    questions: [
      {
        id: 'concern',
        text: '크림에 가장 바라는 점은요?',
        hint: '크림은 마지막 단계라 가장 바라는 한 가지에 맞추는 게 만족도가 높아요.',
        priority: 3,
        options: [
          { value: 'moisture', label: '하루 종일 촉촉하게', keyword: '수분', match: ['수분', '보습', '히알루론', '모이스처', '모이스쳐'], reason: '보습 중심' },
          { value: 'firm', label: '탄력 있고 탱탱하게', keyword: '탄력', match: ['탄력', '콜라겐', '주름', '퍼밍', '리프팅'], reason: '탄력 관리' },
          { value: 'calm', label: '예민한 피부를 편안하게', keyword: '진정', match: ['진정', '시카', '수딩', '병풀'], reason: '진정 관리' },
          { value: 'tone', label: '맑고 환하게', keyword: '미백', match: ['미백', '톤업', '브라이트닝', '비타민', '기미'], reason: '톤 관리' },
        ],
      },
      skin(2),
      {
        id: 'texture',
        text: '어떤 제형이 좋으세요?',
        priority: 1,
        options: [
          { value: 'gel', label: '가볍고 산뜻한 젤 타입', keyword: '젤', match: ['젤', '수분크림', '워터', '산뜻'], reason: '가벼운 젤 제형' },
          { value: 'rich', label: '도톰하고 꾸덕한 타입', keyword: '고보습', match: ['고보습', '밤', '리치', '세라마이드', '장벽', '영양'], reason: '도톰한 제형' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      budget(20_000, 30_000),
    ],
    guide: {
      title: '크림 고르기, 제형부터 정하세요',
      body: [
        '크림은 앞 단계에서 바른 수분과 영양이 날아가지 않게 덮어 주는 역할을 합니다. 같은 보습 크림이라도 제형에 따라 사용감이 크게 달라집니다.',
        '번들거림이 싫다면 젤 타입을, 겨울철이나 건조한 피부라면 도톰한 크림을 고르세요. 예민한 피부는 진정 성분 위주의 제품이 잘 맞습니다.',
        '질문에 답하시면 바라는 효과와 제형에 맞는 크림을 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'cleanser',
    category: 'beauty',
    name: '클렌저',
    tagline: '좋은 피부는 세안에서 시작됩니다',
    baseKeyword: '클렌징',
    mustInclude: ['클렌징', '클렌저', '세안'],
    exclude: [...ACCESSORY, '기기', '브러시', '브러쉬', '티슈', '패드', '헤어', '바디', '치아', '틀니'],
    questions: [
      {
        id: 'type',
        exclusive: true,
        text: '어떤 종류의 클렌저를 찾으세요?',
        priority: 3,
        options: [
          { value: 'foam', label: '거품으로 씻는 폼', keyword: '폼', match: ['폼'], avoid: ['오일', '클렌징워터', '클렌징밤'], reason: '클렌징 폼' },
          { value: 'oil', label: '화장을 녹이는 오일', keyword: '오일', match: ['오일'], avoid: ['폼', '클렌징워터'], reason: '클렌징 오일' },
          { value: 'water', label: '화장솜으로 닦는 워터', keyword: '워터', match: ['워터'], avoid: ['폼', '오일', '젤'], reason: '클렌징 워터' },
          { value: 'balm', label: '부드럽게 녹는 밤', keyword: '밤', match: ['밤'], avoid: ['폼', '오일', '워터'], reason: '클렌징 밤' },
        ],
      },
      skin(2),
      {
        id: 'feel',
        text: '세안 후 어떤 느낌이 좋으세요?',
        priority: 1,
        options: [
          { value: 'mild', label: '당김 없이 순하게', keyword: '약산성', match: ['약산성', '저자극', '순한', '마일드'], reason: '순한 약산성' },
          { value: 'deep', label: '뽀득하고 개운하게', keyword: '딥', match: ['딥', '모공', '피지', '블랙헤드'], reason: '개운한 세정력' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      budget(12_000, 25_000),
    ],
    guide: {
      title: '클렌저, 화장 습관에 맞춰 고르세요',
      body: [
        '클렌저는 평소 화장의 진하기와 피부 타입에 따라 달라져야 합니다. 진한 화장에는 오일이나 밤이, 가벼운 화장이나 아침 세안에는 폼이 잘 맞습니다.',
        '세안 후 당김이 느껴진다면 약산성 제품으로 바꿔 보세요. 피부 장벽에 부담이 적습니다.',
        '질문에 답하시면 종류와 피부 타입에 맞는 클렌저를 찾아 드립니다.',
      ],
    },
  },
];

export { skin as skinQuestion, ACCESSORY };
