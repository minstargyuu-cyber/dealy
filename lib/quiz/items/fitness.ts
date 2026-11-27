import type { Item, Question } from '../types';
import { budgetQuestion as budget } from './beauty';

/**
 * 운동 · 헬스 품목.
 *
 * 건강기능식품과 운동 보조제는 효과를 단정하는 표현을 쓰지 않는다.
 * "살이 빠진다", "근육이 커진다" 같은 말은 식약처가 인정한 문구가 아니면 허위·과대광고가 된다.
 * 그래서 여기서는 사실만 적는다 — 어떤 성분이 들어 있는지, 단백질이 몇 g인지, 유당이 적은지.
 */

/** 먹는 것: 반려동물용·샘플·빈 통을 걸러낸다 */
const NOT_FOOD = ['강아지', '고양이', '반려', '펫', '샘플', '증정', '공병', '빈통', '체험분'];

/** 보충제 살 때 같이 뜨는 도구류. "쉐이커 증정"은 남기고 도구만 파는 것을 뺀다 */
const TOOL_ONLY = ['쉐이커만', '보틀만', '텀블러', '깔때기', '계량스푼', '스푼만', '거치대'];

const period = (priority: number): Question => ({
  id: 'period',
  text: '얼마나 드실 생각이세요?',
  hint: '꾸준히 드실 거라면 큰 용량이 한 달 값으로는 더 저렴한 경우가 많아요.',
  priority,
  options: [
    {
      value: 'long',
      label: '꾸준히 챙길 거예요',
      keyword: '대용량',
      match: ['대용량', '2kg', '3kg', '2.5kg', '90포', '90일', '3개월', '6개월'],
      reason: '넉넉한 용량',
    },
    { value: 'try', label: '일단 한 통만 먹어 볼게요', match: ['1kg', '500g', '30포', '30일', '1개월'], reason: '한 통 체험' },
  ],
});

/** 가루·알약·음료 중 어느 쪽이 편한지 */
const form = (priority: number): Question => ({
  id: 'form',
  text: '어떤 형태가 편하세요?',
  priority,
  options: [
    { value: 'powder', label: '물에 타 먹는 가루', keyword: '분말', match: ['분말', '파우더', '스틱', 'powder'], reason: '가루 형태' },
    { value: 'pill', label: '물과 삼키는 알약', keyword: '캡슐', match: ['캡슐', '정제', '타블렛', '알약'], reason: '알약 형태' },
    { value: 'drink', label: '바로 마시는 음료', keyword: '드링크', match: ['드링크', 'rtd', '음료', '앰플', '액상'], reason: '마시는 형태' },
    { value: 'any', label: '상관없어요' },
  ],
});

const PROTEIN_MUST = [
  '단백질',
  '프로틴',
  'protein',
  '웨이',
  'whey',
  'wpi',
  'wpc',
  'wph',
  '아이솔레이트',
  '카제인',
  '산양유',
  '분리대두',
];

const PROTEIN_CHOOSE = {
  text: '누가 드실 건가요?',
  hint: '드실 분에 따라 맞는 종류와 용량이 달라져요.',
  options: [
    { label: '남성분이 드세요', slug: 'protein' },
    { label: '여성분이 드세요', slug: 'protein-her' },
  ],
};

export const fitnessItems: Item[] = [
  {
    slug: 'protein',
    category: 'health',
    name: '단백질 보충제',
    tagline: '운동한 만큼 채우는 하루 단백질',
    baseKeyword: '단백질 보충제',
    mustInclude: PROTEIN_MUST,
    exclude: [...NOT_FOOD, ...TOOL_ONLY, '환자용', '이유식', '어린이', '키즈', '사료'],
    // "단백질 보충제"로만 검색하면 후보가 적어 브랜드·종류 검색어를 함께 받는다
    extraKeywords: ['프로틴 파우더', '웨이프로틴', '마이프로틴'],
    alt: { slug: 'protein-her', ask: '여성분이 드시나요?', label: '여성용으로 바꾸기' },
    choose: PROTEIN_CHOOSE,
    questions: [
      {
        id: 'goal',
        exclusive: true,
        text: '어떤 목적으로 드세요?',
        hint: '목적에 따라 탄수화물이 들어간 것과 단백질만 든 것으로 갈려요.',
        priority: 3,
        options: [
          {
            value: 'bulk',
            label: '체중과 근육량을 늘리고 싶어요',
            keyword: '게이너',
            match: ['게이너', '벌크', '매스', '고열량', '탄수화물'],
            reason: '열량까지 채우는 구성',
          },
          {
            value: 'lean',
            label: '군살 없이 단백질만 채우고 싶어요',
            keyword: 'WPI',
            solo: true,
            match: ['wpi', '아이솔레이트', '분리유청', '저탄수', '저칼로리', '제로'],
            avoid: ['게이너', '탄수화물'],
            reason: '단백질 위주 구성',
          },
          {
            value: 'meal',
            label: '끼니 대신 간편하게 먹고 싶어요',
            keyword: '식사대용',
            match: ['식사대용', '쉐이크', '밀스', '한끼', '드링크'],
            reason: '끼니 대용',
          },
        ],
      },
      {
        id: 'milk',
        text: '우유를 마시면 속이 불편하세요?',
        hint: '유당이 남아 있는 제품은 속이 더부룩할 수 있어요. 유당을 걸러낸 종류가 따로 있어요.',
        priority: 2,
        options: [
          {
            value: 'sensitive',
            label: '네, 자주 불편해요',
            keyword: '락토프리',
            match: ['wpi', '아이솔레이트', '분리유청', '락토프리', '유당', '산양유', '분리대두', '식물성'],
            avoid: ['wpc', '농축유청'],
            reason: '유당을 줄인 종류',
          },
          { value: 'ok', label: '아니요, 괜찮아요' },
        ],
      },
      {
        id: 'shape',
        text: '어떻게 먹는 게 편하세요?',
        priority: 1,
        options: [
          { value: 'powder', label: '통에 든 가루를 타서', keyword: '분말', match: ['분말', '파우더', 'powder', 'kg'], reason: '가루 형태' },
          { value: 'rtd', label: '바로 마시는 음료로', keyword: '드링크', match: ['드링크', 'rtd', '음료', '마시는'], reason: '마시는 형태' },
          { value: 'bar', label: '씹어 먹는 바로', keyword: '프로틴바', solo: true, match: ['바', 'bar', '스낵', '쿠키'], reason: '바 형태' },
        ],
      },
      period(1),
      budget(30_000, 70_000),
    ],
    guide: {
      title: '단백질 보충제, 이 세 가지만 보면 됩니다',
      body: [
        '첫째, 종류입니다. WPC는 값이 싼 대신 유당이 남아 있고, WPI는 유당을 걸러내 속이 편한 대신 비쌉니다. 우유를 마시고 속이 불편했다면 WPI나 산양유·식물성 쪽을 보세요.',
        '둘째, 1회분 단백질 양입니다. 같은 1kg이라도 한 스쿱에 20g인 제품과 25g인 제품은 실제로 먹는 횟수가 다릅니다. 영양정보표에서 1회 제공량과 단백질 g을 확인하세요.',
        '셋째, 탄수화물입니다. 체중을 늘리려면 탄수화물이 함께 든 게이너가, 군살 없이 단백질만 채우려면 탄수화물이 적은 제품이 맞습니다.',
        '질문에 답하시면 목적과 속 편한 정도에 맞는 제품을 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'protein-her',
    category: 'health',
    name: '여성 단백질 보충제',
    tagline: '부담 없이 챙기는 하루 단백질',
    baseKeyword: '여성 단백질 보충제',
    mustInclude: PROTEIN_MUST,
    exclude: [...NOT_FOOD, ...TOOL_ONLY, '환자용', '이유식', '어린이', '키즈', '사료'],
    extraKeywords: ['여성 프로틴', '다이어트 단백질 쉐이크', '산양유 단백질'],
    alt: { slug: 'protein', ask: '남성분이 드시나요?', label: '남성용으로 바꾸기' },
    hidden: true,
    choose: PROTEIN_CHOOSE,
    questions: [
      {
        id: 'goal',
        exclusive: true,
        text: '어떤 목적으로 드세요?',
        priority: 3,
        options: [
          {
            value: 'meal',
            label: '끼니 대신 간편하게',
            keyword: '식사대용',
            match: ['식사대용', '쉐이크', '밀스', '한끼', '포만'],
            reason: '끼니 대용',
          },
          {
            value: 'lean',
            label: '운동하면서 단백질만 채우고 싶어요',
            keyword: 'WPI',
            solo: true,
            match: ['wpi', '아이솔레이트', '분리유청', '저칼로리', '제로'],
            avoid: ['게이너'],
            reason: '단백질 위주 구성',
          },
          {
            value: 'care',
            label: '콜라겐처럼 같이 챙기는 성분도 있으면 좋겠어요',
            keyword: '콜라겐',
            match: ['콜라겐', '비타민', '유산균', '멀티', '이너뷰티'],
            reason: '함께 든 성분',
          },
        ],
      },
      {
        id: 'milk',
        text: '우유를 마시면 속이 불편하세요?',
        hint: '유당이 남아 있는 제품은 속이 더부룩할 수 있어요.',
        priority: 2,
        options: [
          {
            value: 'sensitive',
            label: '네, 자주 불편해요',
            keyword: '산양유',
            match: ['wpi', '아이솔레이트', '분리유청', '락토프리', '산양유', '분리대두', '식물성', '두유'],
            avoid: ['wpc', '농축유청'],
            reason: '유당을 줄인 종류',
          },
          { value: 'ok', label: '아니요, 괜찮아요' },
        ],
      },
      {
        id: 'taste',
        text: '어떤 맛이 좋으세요?',
        hint: '매일 먹는 것이라 맛이 안 맞으면 남기게 돼요.',
        priority: 1,
        options: [
          { value: 'choco', label: '초코 · 커피처럼 진한 맛', keyword: '초코', match: ['초코', '커피', '카페', '모카'], reason: '진한 맛' },
          { value: 'mild', label: '곡물 · 두유처럼 순한 맛', keyword: '곡물', match: ['곡물', '두유', '미숫가루', '그레인', '오트'], reason: '순한 맛' },
          { value: 'fruit', label: '딸기 · 바나나처럼 상큼한 맛', keyword: '딸기', match: ['딸기', '바나나', '요거트', '베리'], reason: '상큼한 맛' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      period(1),
      budget(30_000, 60_000),
    ],
    guide: {
      title: '여성 단백질 보충제, 고르는 기준',
      body: [
        '끼니 대신 드실 거라면 단백질만 든 제품보다 식사대용 쉐이크가 맞습니다. 단백질 외에 식이섬유와 비타민을 함께 넣어 한 끼 구성에 가깝게 만든 제품들입니다.',
        '운동 후에 드신다면 반대로 탄수화물과 열량이 적고 단백질 비율이 높은 WPI 쪽이 맞습니다.',
        '우유로 속이 불편했다면 산양유나 분리대두·두유 단백질을 보세요. 유당이 적거나 없습니다.',
        '질문에 답하시면 목적과 맛에 맞는 제품을 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'homegym',
    category: 'health',
    name: '홈트레이닝 기구',
    tagline: '집에서, 층간소음 걱정 없이',
    baseKeyword: '홈트레이닝 운동기구',
    mustInclude: [
      '덤벨',
      '아령',
      '케틀벨',
      '요가매트',
      '매트',
      '폼롤러',
      '밴드',
      '튜빙',
      '철봉',
      '푸시업',
      '푸쉬업',
      '워킹패드',
      '러닝머신',
      '스텝퍼',
      '로잉',
      '복근',
      '짐볼',
      '필라테스',
      '운동기구',
      '홈트',
    ],
    exclude: ['보관함', '거치대만', '커버만', '파우치만', '스티커', '장난감', '강아지', '고양이', '유아'],
    extraKeywords: ['덤벨 세트', '요가매트', '워킹패드'],
    questions: [
      {
        id: 'kind',
        exclusive: true,
        text: '어떤 운동을 하실 건가요?',
        hint: '하려는 운동에 따라 필요한 기구가 완전히 달라져요.',
        priority: 3,
        options: [
          {
            value: 'strength',
            label: '근력 운동 (덤벨 · 케틀벨)',
            keyword: '덤벨',
            solo: true,
            match: ['덤벨', '아령', '케틀벨', '바벨', '중량', '벤치'],
            reason: '근력 운동용',
          },
          {
            value: 'cardio',
            label: '유산소 (워킹패드 · 스텝퍼)',
            keyword: '워킹패드',
            solo: true,
            match: ['워킹패드', '러닝머신', '스텝퍼', '사이클', '로잉', '유산소'],
            reason: '유산소용',
          },
          {
            value: 'stretch',
            label: '요가 · 스트레칭 (매트 · 폼롤러)',
            keyword: '요가매트',
            solo: true,
            match: ['요가매트', '매트', '폼롤러', '필라테스', '스트레칭', '마사지'],
            reason: '요가·스트레칭용',
          },
          {
            value: 'bodyweight',
            label: '맨몸 운동 (철봉 · 푸시업바)',
            keyword: '철봉',
            solo: true,
            match: ['철봉', '푸시업', '푸쉬업', '딥스', '복근', '슬라이드'],
            reason: '맨몸 운동용',
          },
        ],
      },
      {
        id: 'noise',
        text: '집에서 소음이 걱정되세요?',
        hint: '아파트나 빌라에서는 뛰거나 바닥에 내려놓을 때 나는 소리가 가장 문제예요.',
        priority: 2,
        options: [
          {
            value: 'quiet',
            label: '네, 아래층이 신경 쓰여요',
            keyword: '저소음',
            match: ['저소음', '무소음', '층간소음', '소음방지', '매트', '우레탄', '코팅'],
            avoid: ['점핑', '줄넘기'],
            reason: '소음을 줄인 제품',
          },
          { value: 'free', label: '아니요, 괜찮아요' },
        ],
      },
      {
        id: 'space',
        text: '둘 공간은 어느 정도예요?',
        priority: 1,
        options: [
          {
            value: 'small',
            label: '좁아서 치워 둘 수 있어야 해요',
            keyword: '접이식',
            match: ['접이식', '폴딩', '휴대', '미니', '슬림', '수납'],
            reason: '접어서 보관',
          },
          { value: 'room', label: '놓아둘 자리가 있어요' },
        ],
      },
      budget(50_000, 200_000),
    ],
    guide: {
      title: '홈트 기구, 사놓고 안 쓰게 되는 이유',
      body: [
        '가장 흔한 이유는 소음입니다. 아파트에서 러닝머신이나 줄넘기는 아래층과 문제가 생기기 쉽습니다. 워킹패드처럼 뛰지 않는 기구나, 바닥에 까는 매트를 함께 보는 편이 안전합니다.',
        '두 번째는 공간입니다. 꺼내 두면 거슬리고 치우면 안 하게 됩니다. 접어서 침대 밑에 넣을 수 있는지 크기를 먼저 재 보세요.',
        '덤벨은 고정식보다 무게를 바꿀 수 있는 조절식이 길게 쓰기 좋습니다. 처음에는 가벼운 무게로 시작해도 몇 달 뒤에는 부족해집니다.',
        '질문에 답하시면 운동 종류와 집 사정에 맞는 기구를 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'preworkout',
    category: 'health',
    name: '운동 전 보충제',
    tagline: '운동 전후에 챙기는 아미노산',
    baseKeyword: '운동 보충제',
    mustInclude: [
      '아르기닌',
      '시트룰린',
      'bcaa',
      'eaa',
      '아미노산',
      '크레아틴',
      '베타알라닌',
      '글루타민',
      '부스터',
      '프리워크아웃',
      '카페인',
    ],
    exclude: [...NOT_FOOD, ...TOOL_ONLY, '어린이', '키즈'],
    extraKeywords: ['아르기닌', '시트룰린', 'BCAA'],
    questions: [
      {
        id: 'want',
        exclusive: true,
        text: '무엇을 챙기고 싶으세요?',
        hint: '성분마다 먹는 시점과 목적이 달라요.',
        priority: 3,
        options: [
          {
            value: 'pump',
            label: '아르기닌 · 시트룰린',
            keyword: '아르기닌',
            solo: true,
            need: ['아르기닌', '시트룰린'],
            match: ['아르기닌', '시트룰린', '말산', '펌핑'],
            reason: '아르기닌·시트룰린',
          },
          {
            value: 'amino',
            label: '운동 중 아미노산 (BCAA · EAA)',
            keyword: 'BCAA',
            solo: true,
            need: ['bcaa', 'eaa', '아미노산'],
            match: ['bcaa', 'eaa', '아미노산', '류신', '글루타민'],
            reason: '운동 중 아미노산',
          },
          {
            value: 'power',
            label: '크레아틴',
            keyword: '크레아틴',
            solo: true,
            need: ['크레아틴'],
            match: ['크레아틴', '모노하이드레이트', '크레아핏'],
            reason: '크레아틴',
          },
          {
            value: 'focus',
            label: '카페인이 든 운동 전 부스터',
            keyword: '프리워크아웃',
            match: ['프리워크아웃', '부스터', '카페인', '에너지'],
            reason: '운동 전 부스터',
          },
        ],
      },
      form(2),
      period(1),
      budget(20_000, 50_000),
    ],
    guide: {
      title: '운동 보충제, 성분부터 구분하세요',
      body: [
        '이름이 비슷해 보여도 목적이 다릅니다. 아르기닌과 시트룰린은 운동 전에, BCAA·EAA는 운동 중이나 직후에, 크레아틴은 시간과 상관없이 매일 일정량을 먹는 식으로 쓰는 사람이 많습니다.',
        '함량 표시를 꼭 보세요. 같은 "아르기닌"이라도 1회분에 들어 있는 양이 제품마다 크게 다릅니다. 섞음 제품은 성분별 함량이 적게 들어 있는 경우가 있습니다.',
        '카페인이 든 부스터는 저녁 운동 때 잠에 영향을 줄 수 있으니 카페인 함량을 확인하세요.',
        '건강기능식품인지 일반식품인지는 포장의 표시로 구분되며, 복용 중인 약이 있다면 전문가와 상의하세요.',
      ],
    },
  },
  {
    slug: 'dietcare',
    category: 'health',
    name: '체중 관리 보조제',
    tagline: '식단 관리에 곁들이는 한 가지',
    baseKeyword: '다이어트 보조제',
    mustInclude: [
      '다이어트',
      '카르니틴',
      '가르시니아',
      'cla',
      '공액리놀레산',
      '덱스트린',
      '식이섬유',
      '녹차추출',
      '체중',
      '쉐이크',
      '포만감',
      '시서스',
    ],
    exclude: [...NOT_FOOD, ...TOOL_ONLY, '어린이', '키즈', '한약', '의약품'],
    extraKeywords: ['L카르니틴', '가르시니아', '다이어트 쉐이크'],
    questions: [
      {
        id: 'who',
        text: '누가 드실 건가요?',
        hint: '성별에 맞춰 구성을 따로 만든 제품이 많아요.',
        priority: 2,
        options: [
          { value: 'women', label: '여성분이 드세요', keyword: '여성', match: ['여성', '우먼', '레이디'], avoid: ['남성'], reason: '여성용 구성' },
          { value: 'men', label: '남성분이 드세요', keyword: '남성', match: ['남성', '맨즈'], avoid: ['여성'], reason: '남성용 구성' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      {
        id: 'kind',
        exclusive: true,
        text: '어떤 쪽을 찾으세요?',
        hint: '성분마다 먹는 방법이 달라요. 포장의 기능성 표시를 함께 확인하세요.',
        priority: 3,
        options: [
          {
            value: 'carnitine',
            label: '카르니틴',
            keyword: '카르니틴',
            solo: true,
            need: ['카르니틴'],
            match: ['카르니틴', 'l-카르니틴'],
            reason: '카르니틴',
          },
          {
            value: 'garcinia',
            label: '가르시니아 · CLA',
            keyword: '가르시니아',
            solo: true,
            need: ['가르시니아', 'cla', '공액리놀레산'],
            match: ['가르시니아', 'cla', '공액리놀레산', 'hca'],
            reason: '가르시니아·CLA',
          },
          {
            value: 'fiber',
            label: '식이섬유 · 난소화성 덱스트린',
            keyword: '식이섬유',
            match: ['식이섬유', '덱스트린', '차전자피', '시서스', '포만'],
            reason: '식이섬유',
          },
          {
            value: 'shake',
            label: '끼니 대신 먹는 쉐이크',
            keyword: '다이어트 쉐이크',
            match: ['쉐이크', '식사대용', '한끼', '밀스'],
            reason: '끼니 대용',
          },
        ],
      },
      form(1),
      budget(20_000, 50_000),
    ],
    guide: {
      title: '체중 관리 보조제, 표시부터 확인하세요',
      body: [
        '포장에 "건강기능식품" 표시와 인정받은 기능성 내용이 적혀 있는지 먼저 보세요. 일반식품은 그런 표시를 쓸 수 없습니다.',
        '성분마다 먹는 방법이 다릅니다. 식이섬유처럼 식사 전에 물과 함께 먹는 것이 있고, 쉐이크처럼 한 끼를 대신하는 것이 있습니다.',
        '보조제는 식단과 운동을 대신하지 않습니다. 1일 섭취량을 지키고, 복용 중인 약이 있거나 임신·수유 중이라면 전문가와 상의하세요.',
        '질문에 답하시면 찾으시는 성분과 형태에 맞는 제품을 찾아 드립니다.',
      ],
    },
  },
];
