import type { Item, Question } from '../types';
import { budgetQuestion as budget } from './beauty';

/** 선물 상품은 이름에 이 중 하나가 거의 항상 들어 있다 */
const GIFT_MUST = ['선물', '세트', '기프트'];
/** 선물 포장 재료만 파는 상품 */
const WRAP_ONLY = ['포장지', '포장박스', '선물상자', '빈박스', '쇼핑백만', '보자기만', '리본끈', '스티커', '메시지카드만', '샘플', '증정'];

/** 연인·배우자 선물: 카드는 하나, 들어가서 받는 분을 고른다 */
const PARTNER_CHOOSE = {
  text: '누구에게 드리나요?',
  hint: '받는 분에 맞춰 선물 종류가 달라져요.',
  options: [
    { label: '남성분께', slug: 'gift-partner' },
    { label: '여성분께', slug: 'gift-partner-her' },
  ],
};

const wrap = (priority: number): Question => ({
  id: 'wrap',
  text: '포장도 신경 쓰시나요?',
  hint: '바로 건네거나 택배로 보낼 때는 쇼핑백이나 보자기가 함께 오는 상품이 편해요.',
  priority,
  options: [
    { value: 'yes', label: '쇼핑백·보자기까지 챙겨 줬으면', keyword: '쇼핑백', match: ['쇼핑백', '보자기', '선물포장', '고급포장'], reason: '포장까지 갖춘' },
    { value: 'any', label: '상관없어요' },
  ],
});

export const giftItems: Item[] = [
  {
    slug: 'gift-parents',
    category: 'gift',
    name: '부모님 · 어르신 선물',
    tagline: '명절과 생신, 마음이 제대로 전해지게',
    baseKeyword: '선물세트',
    mustInclude: GIFT_MUST,
    exclude: [...WRAP_ONLY, '어린이', '유아', '키즈', '반려'],
    questions: [
      {
        id: 'kind',
        exclusive: true,
        text: '어떤 선물을 생각하세요?',
        hint: '받는 분이 평소 즐겨 쓰거나 드시는 것이 가장 실패가 적어요.',
        priority: 3,
        options: [
          { value: 'health', label: '홍삼 같은 건강식품', keyword: '홍삼', match: ['홍삼', '정관장', '녹용', '흑염소', '침향', '진액'], reason: '건강식품' },
          { value: 'meat', label: '한우 · 갈비', keyword: '한우', match: ['한우', '갈비', '등심', '정육', '불고기'], reason: '한우·정육' },
          { value: 'fruit', label: '제철 과일', keyword: '과일', match: ['사과', '샤인머스캣', '한라봉', '천혜향', '레드향', '과일', '신고배'], reason: '제철 과일' },
          { value: 'pantry', label: '참기름 · 견과처럼 두고 먹는 것', keyword: '견과', match: ['견과', '호두', '잣', '참기름', '들기름', '곶감', '표고'], reason: '오래 두고 먹는 먹거리' },
        ],
      },
      {
        id: 'when',
        text: '어떤 날 드리나요?',
        priority: 1,
        options: [
          { value: 'holiday', label: '설 · 추석 명절', match: ['명절', '설날', '추석', '설선물', '한가위'], reason: '명절 선물' },
          { value: 'birthday', label: '생신 · 기념일', match: ['생신', '생일', '기념일', '칠순', '팔순', '환갑'], reason: '생신·기념일' },
          { value: 'any', label: '특별한 날은 아니에요' },
        ],
      },
      wrap(2),
      budget(30_000, 80_000),
    ],
    guide: {
      title: '부모님 선물, 받는 분의 생활을 떠올려 보세요',
      body: [
        '부모님 선물은 값보다 "평소에 잘 쓰실지"가 중요합니다. 건강을 챙기시는 분께는 홍삼 같은 건강식품을, 식구가 모이는 명절에는 한우나 과일처럼 함께 나눌 수 있는 것이 반응이 좋습니다.',
        '택배로 보낸다면 신선식품은 받는 날짜를 꼭 확인하고, 쇼핑백이나 보자기가 함께 오는 상품을 고르면 따로 포장할 필요가 없습니다.',
        '질문에 답하시면 상황과 예산에 맞는 선물세트를 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'gift-friend',
    category: 'gift',
    name: '친구 · 동료 선물',
    tagline: '부담 없이, 그래도 센스 있게',
    baseKeyword: '선물세트',
    mustInclude: GIFT_MUST,
    exclude: [...WRAP_ONLY, '어린이', '유아', '키즈', '남성', '반려'],
    questions: [
      {
        id: 'kind',
        exclusive: true,
        text: '어떤 선물이 좋을까요?',
        hint: '취향을 잘 모르면 매일 쓰고 없어지는 것이 부담이 없어요.',
        priority: 3,
        options: [
          { value: 'hand', label: '매일 쓰는 핸드크림', keyword: '핸드크림', match: ['핸드크림', '핸드 크림', '핸드밤'], reason: '핸드크림' },
          { value: 'scent', label: '집 안을 채우는 디퓨저 · 캔들', keyword: '디퓨저', match: ['디퓨저', '캔들', '향초', '룸스프레이'], reason: '디퓨저·캔들' },
          { value: 'body', label: '바디로션 · 바디워시', keyword: '바디', match: ['바디로션', '바디워시', '바디크림', '샤워젤', '바디'], reason: '바디케어' },
          { value: 'tea', label: '차 · 커피', keyword: '티', match: ['티백', '허브티', '홍차', '녹차', '커피', '드립백', '티세트', '차세트'], avoid: ['티셔츠'], reason: '차·커피' },
        ],
      },
      {
        id: 'scent',
        text: '향은 어떤 쪽이 좋을까요?',
        hint: '취향을 모르겠다면 "상관없어요"가 무난합니다.',
        priority: 2,
        options: [
          { value: 'floral', label: '은은한 꽃 향', keyword: '플로럴', match: ['플로럴', '로즈', '장미', '체리블라썸', '벚꽃', '프리지아'], reason: '꽃 향' },
          { value: 'woody', label: '차분한 우디 · 시트러스', keyword: '우디', match: ['우디', '시트러스', '머스크', '샌달우드', '베르가못', '자몽'], reason: '우디·시트러스 향' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      wrap(1),
      budget(10_000, 30_000),
    ],
    guide: {
      title: '친구·동료 선물, 소모품이 가장 안전합니다',
      body: [
        '취향을 잘 모르는 사이라면 핸드크림, 바디케어, 차처럼 쓰고 없어지는 선물이 부담이 적습니다.',
        '향이 있는 선물은 은은한 꽃 향이나 우디 향이 호불호가 덜하고, 2~3만 원대 세트가 주고받기 편한 가격입니다.',
        '질문에 답하시면 받는 분과 예산에 맞는 선물세트를 찾아 드립니다.',
      ],
    },
  },
  {
    // 이 사이트에 오는 분은 주로 30~50대 여성이라, 연인·배우자 선물은 남성용을 먼저 보여 준다.
    // 질문 화면과 결과 화면의 "여성분께 드리나요?"로 바로 바꿀 수 있다.
    slug: 'gift-partner',
    category: 'gift',
    name: '연인 · 배우자 선물',
    tagline: '쓸 때마다 생각나는 선물',
    baseKeyword: '선물세트',
    mustInclude: GIFT_MUST,
    exclude: [...WRAP_ONLY, '어린이', '유아', '키즈', '여성용', '반려'],
    alt: { slug: 'gift-partner-her', ask: '여성분께 드리나요?', label: '여성 선물로 바꾸기' },
    choose: PARTNER_CHOOSE,
    questions: [
      {
        id: 'kind',
        exclusive: true,
        text: '어떤 선물을 생각하세요?',
        hint: '받는 분이 평소 즐겨 쓰거나 드시는 것이 가장 실패가 적어요.',
        priority: 3,
        options: [
          { value: 'skin', label: '남성 화장품', keyword: '남성 화장품', match: ['남성', '옴므', '맨즈', '포맨', '포 맨'], reason: '남성 화장품' },
          { value: 'health', label: '홍삼 · 영양제', keyword: '홍삼', match: ['홍삼', '정관장', '녹용', '영양제', '비타민'], reason: '건강식품' },
          { value: 'socks', label: '양말 · 속옷', keyword: '남성 양말', match: ['양말', '속옷', '드로즈', '트렁크'], reason: '양말·속옷' },
          { value: 'wallet', label: '지갑 · 벨트', keyword: '남자 지갑', match: ['지갑', '벨트', '카드지갑'], reason: '지갑·벨트' },
        ],
      },
      {
        id: 'when',
        text: '어떤 날 드리나요?',
        priority: 1,
        options: [
          { value: 'birthday', label: '생일 · 기념일', match: ['생일', '기념일', '발렌타인'], reason: '생일·기념일' },
          { value: 'holiday', label: '명절 · 연말', match: ['명절', '설날', '추석', '연말', '크리스마스'], reason: '명절·연말 선물' },
          { value: 'any', label: '그냥 고마워서요' },
        ],
      },
      wrap(2),
      budget(20_000, 40_000),
    ],
    guide: {
      title: '연인·배우자 선물, 매일 쓰는 물건으로',
      body: [
        '매일 손이 가는 물건일수록 오래 기억에 남습니다. 피부 관리를 안 하는 분이라도 올인원 화장품 세트는 쉽게 쓰기 시작합니다.',
        '건강이 걱정된다면 홍삼이나 영양제를, 실용적인 선물을 원한다면 양말·속옷 세트나 지갑을 고르세요.',
        '질문에 답하시면 상황과 예산에 맞는 선물을 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'gift-partner-her',
    category: 'gift',
    name: '연인 · 배우자 선물',
    tagline: '받는 순간 기분이 좋아지는 선물',
    baseKeyword: '선물세트',
    mustInclude: GIFT_MUST,
    exclude: [...WRAP_ONLY, '어린이', '유아', '키즈', '남성', '남자', '옴므', '맨즈', '반려'],
    alt: { slug: 'gift-partner', ask: '남성분께 드리나요?', label: '남성 선물로 바꾸기' },
    hidden: true,
    choose: PARTNER_CHOOSE,
    questions: [
      {
        id: 'kind',
        exclusive: true,
        text: '어떤 선물을 생각하세요?',
        hint: '평소에 아껴 쓰느라 직접 사지 않는 것이 선물로 반응이 좋아요.',
        priority: 3,
        options: [
          { value: 'skin', label: '기초 화장품 세트', keyword: '여성 화장품', match: ['기초세트', '화장품세트', '스킨케어', '크림', '에센스', '앰플'], reason: '기초 화장품' },
          { value: 'perfume', label: '향수', keyword: '향수', match: ['향수', '오드퍼퓸', '오드뚜왈렛', '퍼퓸', 'edp', 'edt'], reason: '향수' },
          { value: 'wallet', label: '지갑', keyword: '여성 지갑', match: ['지갑', '카드지갑', '반지갑', '장지갑'], reason: '여성 지갑' },
          { value: 'jewelry', label: '목걸이 · 귀걸이', keyword: '목걸이', match: ['목걸이', '귀걸이', '팔찌', '반지', '주얼리'], reason: '주얼리' },
        ],
      },
      {
        id: 'when',
        text: '어떤 날 드리나요?',
        priority: 1,
        options: [
          { value: 'birthday', label: '생일 · 기념일', match: ['생일', '기념일', '화이트데이'], reason: '생일·기념일' },
          { value: 'holiday', label: '명절 · 연말', match: ['명절', '설날', '추석', '연말', '크리스마스'], reason: '명절·연말 선물' },
          { value: 'any', label: '그냥 고마워서요' },
        ],
      },
      wrap(2),
      budget(20_000, 40_000),
    ],
    guide: {
      title: '연인·배우자 선물, 아껴 쓰던 것을 넉넉하게',
      body: [
        '평소에 아까워서 직접 사지 않던 화장품이나 향수가 선물로 가장 반응이 좋습니다.',
        '향수는 취향을 많이 타니 평소 쓰는 향을 모르면 기초 화장품 세트나 지갑처럼 실패가 적은 선물을 고르세요.',
        '질문에 답하시면 상황과 예산에 맞는 선물을 찾아 드립니다.',
      ],
    },
  },
  {
    // 1014(유아동 베스트)는 기저귀·턱받이 위주라 선물 후보로 쓰지 않고 검색어로만 찾는다 (2026-11-22 확인)
    slug: 'gift-kids',
    category: 'gift',
    name: '아이 선물',
    tagline: '나이에 맞아야 오래 갖고 놀아요',
    baseKeyword: '선물',
    mustInclude: ['장난감', '완구', '블록', '레고', '인형', '교구', '책', '전집', '놀이', '퍼즐', '키즈', '어린이', '유아', '아기', '베이비', '아동', '주니어', '초등'],
    exclude: [...WRAP_ONLY, '기저귀', '물티슈', '분유', '쓰레기', '리필', '턱받이', '젖병', '성인', '반려', '강아지', '고양이', '임산부', '산모', '수유', '답례품', '답례', '단체', '10개세트', '20개세트'],
    questions: [
      {
        id: 'age',
        exclusive: true,
        text: '아이가 몇 살인가요?',
        hint: '나이에 맞지 않는 장난감은 금방 싫증 나거나, 3살 미만에게는 작은 부품이 위험할 수 있어요.',
        // 나이는 상품명에 잘 안 적혀 있어 맞지 않는 나이 표시(avoid)로 거르고, 선물 종류를 가장 중요한 조건으로 본다
        priority: 2,
        options: [
          {
            value: 'baby',
            label: '돌 전 아기 (0~12개월)',
            keyword: '아기',
            match: ['신생아', '아기', '베이비', '0개월', '3개월', '6개월', '딸랑이', '치발기', '모빌', '애착', '백일', '돌선물'],
            avoid: ['36개월이상', '3세이상', '4세이상', '8세이상', '14세이상', '초등', '자석'],
            // 아기용이라고 적힌 것만 (작은 부품·자석이 든 장난감이 섞이지 않게)
            need: ['신생아', '아기', '베이비', '개월', '딸랑이', '치발기', '모빌', '애착', '백일', '출산', '돌선물', '몬테소리'],
            reason: '돌 전 아기용',
          },
          {
            value: 'toddler',
            label: '1~3세',
            keyword: '유아',
            match: ['유아', '12개월', '18개월', '24개월', '1세', '2세', '3세', '돌', '두돌', '걸음마', '붕붕카', '듀플로', '사운드북'],
            avoid: ['36개월이상', '4세이상', '8세이상', '14세이상', '초등', '자석블록', '자석블럭'],
            need: ['유아', '아기', '베이비', '개월', '1세', '2세', '3세', '돌', '걸음마', '붕붕카', '듀플로', '사운드북', '원목', '몬테소리'],
            reason: '1~3세용',
          },
          {
            value: 'kid',
            label: '4~7세 (유치원)',
            keyword: '어린이',
            match: ['유치원', '어린이', '4세', '5세', '6세', '7세', '36개월'],
            avoid: ['신생아', '치발기', '딸랑이', '모빌', '14세이상'],
            reason: '유치원생용',
          },
          {
            value: 'school',
            label: '초등학생',
            keyword: '초등학생',
            match: ['초등', '8세', '9세', '10세', '11세', '12세', '주니어'],
            avoid: ['신생아', '치발기', '딸랑이', '모빌', '유아'],
            reason: '초등학생용',
          },
        ],
      },
      {
        id: 'kind',
        exclusive: true,
        text: '어떤 선물을 생각하세요?',
        hint: '잘 모르겠다면 장난감이 가장 반응이 좋아요.',
        priority: 3,
        options: [
          { value: 'toy', label: '장난감', keyword: '장난감', match: ['장난감', '완구', '블록', '레고', '인형', '자동차', '로봇', '미니카', '놀이'], reason: '장난감' },
          { value: 'book', label: '책 · 교구', keyword: '교구', match: ['책', '전집', '교구', '퍼즐', '학습', '사운드북', '보드북', '그림책'], reason: '책·교구' },
          { value: 'wear', label: '옷 · 가방 · 신발', keyword: '아동', match: ['가방', '책가방', '신발', '내복', '잠옷', '모자', '장갑', '목도리', '실내화', '패딩', '옷'], reason: '옷·잡화' },
          { value: 'digital', label: '키즈 카메라 · 전자기기', keyword: '키즈카메라', match: ['카메라', '키즈폰', '키즈워치', '스마트워치', '태블릿', '전자'], reason: '키즈 전자기기' },
        ],
      },
      {
        id: 'sex',
        exclusive: true,
        text: '남자아이인가요, 여자아이인가요?',
        priority: 1,
        options: [
          { value: 'boy', label: '남자아이', keyword: '남아', match: ['남아', '남자아이', '남자', '공룡', '자동차', '로봇', '미니카'], reason: '남자아이' },
          { value: 'girl', label: '여자아이', keyword: '여아', match: ['여아', '여자아이', '여자', '공주', '소꿉', '인형', '메이크업'], reason: '여자아이' },
          { value: 'any', label: '상관없어요 / 모르겠어요' },
        ],
      },
      budget(10_000, 30_000),
    ],
    guide: {
      title: '아이 선물, 나이가 가장 먼저입니다',
      body: [
        '아이 선물은 나이에 맞는 것이 가장 중요합니다. 돌 전 아기는 입에 넣어도 안전한 소재를, 1~3세는 작은 부품이 없는 큰 장난감을, 유치원생부터는 혼자 만들고 노는 블록이나 역할 놀이를 좋아합니다.',
        '상품 이름이나 상세 페이지에 적힌 사용 연령과 KC 인증을 꼭 확인하세요. 조카나 지인 아이라면 이미 갖고 있을 만한 인기 장난감보다 책·교구나 옷이 겹칠 일이 적습니다.',
        '질문에 답하시면 나이와 예산에 맞는 선물을 찾아 드립니다.',
      ],
    },
  },
];
