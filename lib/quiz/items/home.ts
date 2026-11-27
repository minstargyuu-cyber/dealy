import type { Item } from '../types';
import { budgetQuestion as budget } from './beauty';

const PARTS = [
  '필터만', '부품', '교체', '호환', '전용', '거치대', '받침', '커버만', '세정제', '클리너', '액세서리', '리필',
];

export const homeItems: Item[] = [
  {
    slug: 'airfryer',
    category: 'home',
    name: '에어프라이어',
    tagline: '우리 집 식탁에 맞는 크기로',
    baseKeyword: '에어프라이어',
    mustInclude: ['에어프라이어'],
    exclude: [...PARTS, '종이호일', '종이 호일', '실리콘', '트레이', '용기', '전용랙', '오븐랙', '꼬치', '매트', '시트', '에어프라이어용', '철망', '그릴망'],
    questions: [
      {
        id: 'family',
        exclusive: true,
        text: '몇 분이 함께 드시나요?',
        priority: 3,
        options: [
          { value: 'small', label: '1~2명', keyword: '소형', match: ['소형', '미니', '1인', '2인', '2L', '3L', '3.5L', '2리터', '3리터'], avoid: ['대용량', '특대', '10L', '12L', '16리터', '16L', '20L', '24L', '30L'], reason: '1~2인 가구' },
          { value: 'mid', label: '3~4명', keyword: '5L', match: ['4L', '4.5L', '5L', '5.5L', '6L', '5리터', '6리터', '4인'], avoid: ['미니', '1인용', '특대', '16리터', '16L', '20L', '24L', '30L'], reason: '3~4인 가구' },
          { value: 'large', label: '5명 이상', keyword: '대용량', match: ['대용량', '특대', '대형', '7L', '8L', '10L', '12L', '16L', '16리터'], avoid: ['미니', '소형', '1인용'], reason: '5인 이상 가구' },
        ],
      },
      {
        id: 'shape',
        text: '어떤 형태가 좋으세요?',
        hint: '바스켓형은 간편하고, 오븐형은 여러 단으로 한 번에 많이 조리합니다.',
        priority: 2,
        options: [
          { value: 'basket', label: '서랍처럼 넣고 빼는 바스켓형', avoid: ['오븐형', '전기오븐', '오븐겸용'], reason: '간편한 바스켓형' },
          { value: 'oven', label: '안이 보이는 오븐형', keyword: '오븐형', match: ['오븐'], reason: '오븐형' },
        ],
      },
      {
        id: 'care',
        text: '관리에서 더 중요한 쪽은요?',
        priority: 1,
        options: [
          { value: 'steel', label: '코팅 걱정 없는 스테인리스', keyword: '스테인리스', match: ['스테인리스', '스텐', '스테인레스'], reason: '스테인리스 내부' },
          { value: 'easy', label: '식기세척기에 넣을 수 있는 것', keyword: '식기세척기', match: ['식기세척기', '세척'], reason: '세척 편의' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      budget(70_000, 150_000),
    ],
    guide: {
      title: '에어프라이어, 용량이 절반입니다',
      body: [
        '에어프라이어를 사고 후회하는 가장 흔한 이유는 용량입니다. 1~2인 가구는 3L 안팎, 3~4인 가구는 5L 이상이 넉넉합니다.',
        '바스켓형은 넣고 빼기 쉬워 간식과 냉동식품에 좋고, 오븐형은 통닭이나 여러 단 요리에 유리합니다. 코팅 벗겨짐이 걱정된다면 스테인리스 내부 제품을 고르세요.',
        '질문에 답하시면 가족 수와 쓰임새에 맞는 제품을 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'kettle',
    category: 'home',
    name: '전기포트',
    tagline: '매일 마시는 물과 차를 위해',
    baseKeyword: '전기포트',
    mustInclude: ['전기포트', '전기주전자', '커피포트', '티포트', '무선포트', '전기 포트', '전기 주전자'],
    exclude: PARTS,
    questions: [
      {
        id: 'material',
        exclusive: true,
        text: '어떤 소재가 좋으세요?',
        priority: 3,
        options: [
          { value: 'steel', label: '튼튼하고 위생적인 스테인리스', keyword: '스테인리스', match: ['스테인리스', '스텐', '스테인레스'], avoid: ['유리'], reason: '스테인리스 소재' },
          { value: 'glass', label: '속이 보이는 유리', keyword: '유리', match: ['유리', '글라스'], reason: '유리 소재' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      {
        id: 'feature',
        text: '주로 어떻게 쓰실 건가요?',
        priority: 2,
        options: [
          { value: 'temp', label: '차나 분유에 맞게 온도를 조절', keyword: '온도조절', match: ['온도조절', '분유', '티포트', '온도설정'], reason: '온도 조절 기능' },
          { value: 'warm', label: '끓인 뒤 따뜻하게 유지', keyword: '보온', reason: '보온 기능' },
          { value: 'basic', label: '물만 빨리 끓으면 돼요', reason: '기본에 충실한 제품' },
        ],
      },
      {
        id: 'size',
        exclusive: true,
        text: '한 번에 얼마나 끓이세요?',
        priority: 1,
        options: [
          { value: 'small', label: '한두 잔 정도', keyword: '1L', match: ['1L', '0.8L', '0.6L', '1리터', '미니', '소형'], reason: '1L 안팎 용량' },
          { value: 'large', label: '가족이 함께 마실 만큼', keyword: '1.7L', match: ['1.5L', '1.7L', '1.8L', '2L', '대용량'], reason: '넉넉한 용량' },
        ],
      },
      budget(20_000, 40_000),
    ],
    guide: {
      title: '전기포트, 소재와 기능을 먼저 보세요',
      body: [
        '전기포트는 매일 입에 닿는 물을 끓이는 만큼 소재가 중요합니다. 스테인리스는 튼튼하고 관리가 쉬우며, 유리는 물때가 눈에 보여 청결을 확인하기 좋습니다.',
        '차를 즐기거나 분유를 타야 한다면 온도 조절 기능이 있는 제품이 편리합니다.',
        '질문에 답하시면 소재와 쓰임새에 맞는 제품을 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'blender',
    category: 'home',
    name: '블렌더 · 믹서',
    tagline: '아침 한 잔부터 이유식까지',
    baseKeyword: '블렌더',
    mustInclude: ['블렌더', '믹서'],
    exclude: [...PARTS, '칼날만', '교체 칼날', '뚜껑', '컵만', '보틀만', '반죽', '콘크리트'],
    questions: [
      {
        id: 'use',
        exclusive: true,
        text: '주로 무엇을 만드실 건가요?',
        priority: 3,
        options: [
          { value: 'smoothie', label: '과일 주스와 스무디', match: ['주스', '스무디', '믹서'], avoid: ['핸드블렌더', '도깨비'], reason: '주스·스무디용' },
          { value: 'power', label: '얼음, 견과류까지 곱게', keyword: '초고속', match: ['초고속', '고속', '진공', '얼음', 'rpm'], avoid: ['핸드블렌더'], reason: '강력한 초고속' },
          { value: 'chop', label: '이유식과 재료 다지기', keyword: '다지기', match: ['다지기', '이유식', '초퍼', '핸드블렌더'], reason: '다지기 겸용' },
          { value: 'portable', label: '들고 다니며 한 잔씩', keyword: '휴대용', match: ['휴대용', '텀블러', '무선'], reason: '휴대용' },
        ],
      },
      {
        id: 'jar',
        text: '용기는 어떤 것이 좋으세요?',
        priority: 2,
        options: [
          { value: 'glass', label: '냄새가 배지 않는 유리', keyword: '유리', match: ['유리', '글라스'], reason: '유리 용기' },
          { value: 'light', label: '가볍고 깨지지 않는 것', keyword: '트라이탄', match: ['트라이탄', '텀블러'], reason: '가벼운 트라이탄 용기' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      {
        id: 'noise',
        text: '소음이 신경 쓰이시나요?',
        priority: 1,
        options: [
          { value: 'quiet', label: '네, 조용했으면 해요', keyword: '저소음', match: ['저소음', '조용'], reason: '저소음' },
          { value: 'any', label: '괜찮아요' },
        ],
      },
      budget(50_000, 150_000),
    ],
    guide: {
      title: '블렌더, 무엇을 갈지부터 정하세요',
      body: [
        '블렌더는 용도에 따라 필요한 힘이 다릅니다. 부드러운 과일 주스는 일반 블렌더로 충분하지만, 얼음이나 견과류를 곱게 갈려면 초고속 블렌더가 필요합니다.',
        '유리 용기는 냄새와 색이 배지 않고, 트라이탄 용기는 가볍고 깨질 걱정이 없습니다.',
        '질문에 답하시면 쓰임새에 맞는 제품을 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'vacuum',
    category: 'home',
    name: '무선청소기',
    tagline: '꺼내기 쉬워야 자주 씁니다',
    baseKeyword: '무선청소기',
    mustInclude: ['청소기'],
    exclude: [
      ...PARTS, '배터리만', '헤드만', '브러시', '브러쉬', '먼지봉투', '먼지통', '노즐만', '호스', '어댑터',
      '충전기', '로봇', '차량용', '침구', '압축', '가방', '흡모기', '미용',
    ],
    questions: [
      {
        id: 'point',
        text: '청소기에서 가장 중요한 점은요?',
        hint: '지금 쓰는 청소기에서 가장 불편했던 점을 떠올려 보세요.',
        priority: 3,
        options: [
          { value: 'power', label: '먼지를 확실히 빨아들이는 힘', keyword: '강력 흡입', match: ['강력', '흡입', 'kpa', 'bldc'], reason: '강한 흡입력' },
          { value: 'light', label: '손목이 편한 가벼움', keyword: '초경량', match: ['초경량', '경량', '가벼운', '핸디'], reason: '가벼운 무게' },
          { value: 'mop', label: '물걸레까지 한 번에', keyword: '물걸레', reason: '물걸레 겸용' },
        ],
      },
      {
        id: 'pet',
        text: '반려동물이나 긴 머리카락이 많은 집인가요?',
        priority: 2,
        options: [
          { value: 'yes', label: '네, 털과 머리카락이 많아요', keyword: '펫', match: ['펫', '반려', '털', '애견'], reason: '반려동물 털 대응' },
          { value: 'no', label: '아니요' },
        ],
      },
      {
        id: 'station',
        text: '먼지통 비우기는 어떻게 하고 싶으세요?',
        priority: 1,
        options: [
          { value: 'auto', label: '거치하면 알아서 비워졌으면', keyword: '자동먼지비움', match: ['먼지비움', '스테이션', '타워', '자동비움'], reason: '자동 먼지 비움' },
          { value: 'manual', label: '직접 비워도 괜찮아요' },
        ],
      },
      budget(70_000, 170_000),
    ],
    guide: {
      title: '무선청소기, 무게와 흡입력 사이에서',
      body: [
        '무선청소기는 흡입력이 셀수록 무겁고, 가벼울수록 힘이 약해지는 경향이 있습니다. 매일 가볍게 쓸지, 주말에 꼼꼼히 쓸지를 먼저 정하세요.',
        '반려동물이 있다면 털 엉킴 방지 브러시가 있는 제품을, 바닥 걸레질까지 한 번에 끝내고 싶다면 물걸레 겸용 제품을 고르세요.',
        '질문에 답하시면 집과 생활에 맞는 제품을 찾아 드립니다.',
      ],
    },
  },
];
