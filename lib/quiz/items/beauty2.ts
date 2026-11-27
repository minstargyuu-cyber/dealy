import type { Item, Question } from '../types';
import { ACCESSORY, budgetQuestion as budget, skinQuestion as skin } from './beauty';

const scent: Question = {
  id: 'scent',
  text: '향은 어떤 쪽이 좋으세요?',
  priority: 2,
  options: [
    { value: 'perfume', label: '은은하게 오래 남는 향', keyword: '퍼퓸', match: ['퍼퓸', '향수', '플로럴', '머스크'], reason: '향이 좋은 제품' },
    { value: 'none', label: '향이 거의 없는 순한 것', keyword: '무향', match: ['무향', '저자극', '순한'], reason: '무향·저자극' },
    { value: 'any', label: '상관없어요' },
  ],
};

const bigSize: Question = {
  id: 'size',
  text: '용량은 어느 쪽이 좋으세요?',
  priority: 1,
  options: [
    { value: 'big', label: '오래 쓰는 대용량', keyword: '대용량', match: ['대용량', '1000ml', '1l', '800ml', '750ml', '500ml'], reason: '대용량' },
    { value: 'any', label: '상관없어요' },
  ],
};

export const beautyItems2: Item[] = [
  {
    slug: 'toner',
    category: 'beauty',
    name: '토너',
    tagline: '세안 후 첫 단계, 피부 결부터',
    baseKeyword: '토너',
    mustInclude: ['토너'],
    exclude: [...ACCESSORY, '패드', '헤어', '두피', '바디', '프린터', '카트리지', '레이저', '잉크', '재생', '복합기', '스킨로션세트'],
    questions: [
      {
        id: 'purpose',
        text: '토너에 가장 바라는 점은요?',
        hint: '세안 직후 피부가 어떤지 떠올려 보세요. 당기면 수분, 붉으면 진정이 맞아요.',
        priority: 3,
        options: [
          { value: 'moisture', label: '속까지 촉촉하게', keyword: '수분', match: ['수분', '히알루론', '보습'], reason: '수분 보충' },
          { value: 'calm', label: '붉고 예민한 피부를 진정', keyword: '진정', match: ['진정', '시카', '병풀', '어성초', '티트리'], reason: '진정 관리' },
          { value: 'peel', label: '각질과 피부 결 정돈', keyword: '각질', match: ['각질', 'aha', 'bha', 'pha', '필링', '결'], reason: '각질·결 정돈' },
        ],
      },
      skin(2),
      {
        id: 'type',
        text: '어떤 제형을 좋아하세요?',
        priority: 1,
        options: [
          { value: 'water', label: '물처럼 가볍게 닦아 내는', keyword: '워터', match: ['워터', '닦토', '산뜻'], reason: '가벼운 물 제형' },
          { value: 'essence', label: '쫀쫀하게 스며드는', keyword: '에센스', match: ['에센스', '앰플', '쫀쫀', '고보습'], reason: '쫀쫀한 에센스 제형' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      budget(12_000, 25_000),
    ],
    guide: {
      title: '토너, 닦아 낼지 채울지부터 정하세요',
      body: [
        '토너는 세안 후 남은 노폐물을 닦아 내는 용도와, 다음 단계를 위해 수분을 채우는 용도로 나뉩니다.',
        '각질이 고민이면 AHA·BHA 성분의 닦아 내는 토너를, 속당김이 고민이면 쫀쫀한 에센스 타입을 고르세요.',
        '질문에 답하시면 목적과 피부 타입에 맞는 토너를 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'eyecream',
    category: 'beauty',
    name: '아이크림',
    tagline: '가장 먼저 나이가 보이는 곳을 위해',
    baseKeyword: '아이크림',
    mustInclude: ['아이크림', '아이세럼', '아이밤', '아이젤'],
    exclude: ACCESSORY,
    questions: [
      {
        id: 'concern',
        text: '눈가에서 가장 신경 쓰이는 점은요?',
        hint: '아침에 거울을 볼 때 가장 먼저 눈에 띄는 것을 골라 주세요.',
        priority: 3,
        options: [
          { value: 'wrinkle', label: '잔주름과 처짐', keyword: '주름', match: ['주름', '링클', '탄력', '레티놀', '콜라겐', '펩타이드', '리프팅'], reason: '주름·탄력 관리' },
          { value: 'dark', label: '다크서클과 칙칙함', keyword: '다크서클', match: ['다크서클', '미백', '브라이트닝', '비타민'], reason: '다크서클 관리' },
          { value: 'dry', label: '건조함과 붓기', keyword: '보습', match: ['보습', '수분', '히알루론', '붓기'], reason: '보습 관리' },
        ],
      },
      {
        id: 'texture',
        text: '어떤 사용감이 좋으세요?',
        priority: 2,
        options: [
          { value: 'light', label: '메이크업 전에도 가벼운', keyword: '젤', match: ['젤', '세럼', '가벼운', '산뜻'], reason: '가벼운 사용감' },
          { value: 'rich', label: '밤에 듬뿍 바르는 영양감', keyword: '고영양', match: ['영양', '리치', '밤', '고보습', '농축'], reason: '영양감 있는 사용감' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      {
        id: 'area',
        text: '눈가에만 쓰실 건가요?',
        priority: 1,
        options: [
          { value: 'eye', label: '네, 눈가에만요' },
          { value: 'multi', label: '팔자와 목까지 함께 쓰고 싶어요', keyword: '멀티', match: ['멀티', '얼굴전체', '올페이스', '페이스', '대용량'], reason: '얼굴 전체 겸용' },
        ],
      },
      budget(15_000, 35_000),
    ],
    guide: {
      title: '아이크림, 고민 하나에 맞춰 고르세요',
      body: [
        '눈가는 얼굴에서 피부가 가장 얇아 주름과 건조함이 먼저 나타납니다. 그래서 고민에 맞는 성분을 고르는 것이 중요합니다.',
        '잔주름에는 레티놀·펩타이드 성분을, 칙칙함에는 비타민 성분을, 건조함에는 보습 위주의 제품을 고르세요.',
        '질문에 답하시면 고민과 사용감에 맞는 아이크림을 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'maskpack',
    category: 'beauty',
    name: '마스크팩',
    tagline: '하루 15분, 집에서 하는 관리',
    baseKeyword: '마스크팩',
    mustInclude: ['마스크팩', '시트마스크', '마스크시트', '시트팩'],
    exclude: ['샘플', '보관', '케이스', '냉장고', 'led', '기기', '실리콘', '덮개', '헤어', '발', '손', '풋', '핸드'],
    questions: [
      {
        id: 'concern',
        text: '어떤 관리가 필요하세요?',
        hint: '지금 피부 상태에서 가장 급한 한 가지를 골라 주세요.',
        priority: 3,
        options: [
          { value: 'moisture', label: '건조한 피부에 수분', keyword: '수분', match: ['수분', '히알루론', '보습'], reason: '수분 관리' },
          { value: 'calm', label: '달아오른 피부 진정', keyword: '진정', match: ['진정', '시카', '병풀', '티트리', '어성초', '알로에'], reason: '진정 관리' },
          { value: 'firm', label: '탄력과 주름', keyword: '탄력', match: ['탄력', '콜라겐', '주름', '리프팅', '펩타이드'], reason: '탄력 관리' },
          { value: 'tone', label: '맑고 환한 톤', keyword: '미백', match: ['미백', '비타민', '브라이트닝', '톤업', '광채'], reason: '톤 관리' },
        ],
      },
      skin(2),
      {
        id: 'pack',
        text: '얼마나 자주 하실 건가요?',
        priority: 1,
        options: [
          { value: 'daily', label: '거의 매일, 넉넉하게', keyword: '대용량', match: ['대용량', '30매', '50매', '100매', '데일리', '1일1팩'], reason: '매일 쓰는 대용량' },
          { value: 'special', label: '가끔, 좋은 것으로', reason: '특별 관리용' },
        ],
      },
      budget(10_000, 25_000),
    ],
    guide: {
      title: '마스크팩, 자주 쓸지 가끔 쓸지',
      body: [
        '마스크팩은 매일 가볍게 쓰는 데일리 팩과, 주 1~2회 집중 관리하는 팩으로 나뉩니다.',
        '매일 쓴다면 장당 가격이 낮은 대용량을, 중요한 날 전에 쓴다면 영양 성분이 진한 제품을 고르세요.',
        '질문에 답하시면 필요한 관리와 예산에 맞는 마스크팩을 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'cushion',
    category: 'beauty',
    name: '쿠션',
    tagline: '하루의 피부 표현을 결정하는 한 가지',
    baseKeyword: '쿠션 파운데이션',
    mustInclude: ['쿠션'],
    exclude: [
      '방석', '베개', '소파', '의자', '등받이', '침대', '인테리어', '차량', '무릎', '허리', '좌식', '바닥',
      '바디필로우', '임산부', '선쿠션', '퍼프만', '케이스만', '솜', '쿠션커버',
    ],
    questions: [
      {
        id: 'finish',
        exclusive: true,
        text: '어떤 피부 표현을 원하세요?',
        priority: 3,
        options: [
          { value: 'glow', label: '촉촉하고 윤기 나게', keyword: '글로우', match: ['글로우', '촉촉', '윤광', '물광', '광채', '세럼'], reason: '윤기 있는 표현' },
          { value: 'matte', label: '보송하고 매끈하게', keyword: '매트', match: ['매트', '보송', '벨벳', '블러', '픽싱'], reason: '보송한 표현' },
          { value: 'natural', label: '내 피부처럼 자연스럽게', keyword: '내추럴', match: ['내추럴', '스킨핏', '누드', '세미'], reason: '자연스러운 표현' },
        ],
      },
      {
        id: 'cover',
        text: '커버력은 어느 정도가 좋으세요?',
        hint: '잡티가 많으면 커버형, 맨얼굴처럼 보이고 싶으면 얇은 쪽이 들뜨지 않아요.',
        priority: 2,
        options: [
          { value: 'high', label: '잡티까지 확실하게', keyword: '커버', match: ['커버', '컨실'], reason: '높은 커버력' },
          { value: 'light', label: '얇고 가볍게', match: ['가벼운', '라이트', '톤업', '누드', '에어'], reason: '가벼운 커버' },
        ],
      },
      skin(1),
      {
        id: 'last',
        text: '오후가 되면 화장이 어떤가요?',
        hint: '쉽게 무너진다면 지속력을 내세운 제품이 덧바를 일이 적어요.',
        priority: 1,
        options: [
          { value: 'fade', label: '쉽게 무너지고 지워져요', keyword: '롱웨어', match: ['롱웨어', '지속', '무너짐', '커버핏', '마스크'], reason: '오래가는 지속력' },
          { value: 'ok', label: '괜찮은 편이에요' },
        ],
      },
      budget(15_000, 35_000),
    ],
    guide: {
      title: '쿠션, 피부 표현부터 정하세요',
      body: [
        '쿠션은 커버력보다 마무리감이 만족도를 좌우합니다. 건조한 피부에 매트 쿠션을 쓰면 들뜨고, 지성 피부에 글로우 쿠션을 쓰면 번들거립니다.',
        '건조하다면 글로우·세럼 타입을, 번들거림이 고민이면 매트 타입을 고르세요.',
        '질문에 답하시면 원하는 표현과 커버력에 맞는 쿠션을 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'shampoo',
    category: 'beauty',
    name: '샴푸',
    tagline: '두피가 편해야 머릿결이 삽니다',
    baseKeyword: '샴푸',
    mustInclude: ['샴푸'],
    exclude: [
      '강아지', '애견', '고양이', '펫', '반려', '카샴푸', '세차', '샴푸캡', '브러쉬', '브러시', '의자', '샴푸대',
      '유아', '베이비', '키즈', '샘플', '공병', '디스펜서',
    ],
    questions: [
      {
        id: 'concern',
        text: '머리와 두피에서 가장 신경 쓰이는 점은요?',
        hint: '가장 신경 쓰이는 하나만 골라 주세요. 두피 고민과 머릿결 고민은 맞는 샴푸가 달라요.',
        priority: 3,
        options: [
          { value: 'loss', label: '빠지는 머리와 힘없는 볼륨', // 쿠팡 검색은 '탈모', '맥주효모' 같은 말이 들어가면 엉뚱한 상품을 돌려주므로 검색어로 쓰지 않는다
          keyword: '볼륨', match: ['볼륨', '탈모', '두피강화', '카페인', '뿌리'], reason: '볼륨·두피 관리' },
          { value: 'damage', label: '푸석하고 손상된 머릿결', keyword: '손상모', match: ['손상', '데미지', '단백질', '케라틴', '리페어', '영양'], reason: '손상모 관리' },
          { value: 'oily', label: '기름지고 가려운 두피', keyword: '지성 두피', match: ['지성', '비듬', '쿨링', '딥클렌징', '스케일링', '티트리'], reason: '지성 두피 관리' },
          { value: 'mild', label: '예민한 두피', keyword: '약산성', match: ['약산성', '저자극', '민감', '순한'], reason: '순한 약산성' },
        ],
      },
      scent,
      bigSize,
      budget(10_000, 20_000),
    ],
    guide: {
      title: '샴푸는 머릿결이 아니라 두피에 맞추세요',
      body: [
        '샴푸는 두피를 씻는 제품입니다. 머릿결 고민은 트리트먼트로, 두피 고민은 샴푸로 해결하는 것이 기본입니다.',
        '머리가 빠진다면 탈모 완화 기능성 샴푸를, 오후만 되면 기름진다면 지성 두피용을, 두피가 따갑다면 약산성 샴푸를 고르세요.',
        '질문에 답하시면 두피 고민에 맞는 샴푸를 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'bodylotion',
    category: 'beauty',
    name: '바디로션',
    tagline: '샤워 후 3분, 온몸을 촉촉하게',
    baseKeyword: '바디로션',
    mustInclude: ['바디로션', '바디크림', '바디밀크', '바디에멀전', '바디버터'],
    exclude: [...ACCESSORY, '유아', '베이비', '키즈'],
    questions: [
      {
        id: 'dry',
        text: '몸 피부가 얼마나 건조하세요?',
        hint: '샤워하고 30분 뒤 정강이나 팔꿈치를 떠올려 보세요.',
        priority: 3,
        options: [
          { value: 'very', label: '하얗게 일어날 만큼 건조해요', keyword: '고보습', match: ['고보습', '세라마이드', '시어버터', '크림', '집중', '버터'], reason: '고보습' },
          { value: 'normal', label: '보통이에요', keyword: '수분', match: ['수분', '데일리', '산뜻', '로션'], reason: '산뜻한 수분감' },
          { value: 'itchy', label: '가렵고 예민해요', keyword: '저자극', match: ['저자극', '민감', '아토', '약산성', '무향', '더마'], reason: '저자극' },
        ],
      },
      scent,
      bigSize,
      budget(12_000, 25_000),
    ],
    guide: {
      title: '바디로션, 건조한 정도에 맞추세요',
      body: [
        '바디로션은 샤워 후 물기가 남아 있을 때 바르면 보습 효과가 가장 좋습니다.',
        '겨울철에 하얗게 일어난다면 세라마이드나 시어버터가 든 고보습 제품을, 가렵고 예민하다면 무향 저자극 제품을 고르세요.',
        '질문에 답하시면 피부 상태와 향 취향에 맞는 바디로션을 찾아 드립니다.',
      ],
    },
  },
];
