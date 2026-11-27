import type { Item, Question } from '../types';
import { budgetQuestion as budget } from './beauty';

/**
 * 건강기능식품은 효과를 단정하는 표현을 쓰지 않는다.
 * "어떤 점을 보고 고르면 좋은지"만 말하고, 기능성은 제품의 표시를 확인하도록 안내한다.
 */
const NOT_FOOD = ['강아지', '고양이', '반려', '펫', '샘플', '증정', '공병', '케이스', '통만', '빈통'];

const period = (priority: number): Question => ({
  id: 'period',
  text: '얼마나 챙겨 드실 생각이세요?',
  hint: '꾸준히 드실 거라면 넉넉한 구성이 한 달 값이 더 저렴한 경우가 많아요.',
  priority,
  options: [
    { value: 'long', label: '꾸준히, 3개월분 이상', keyword: '3개월', match: ['3개월', '6개월', '90일', '180일', '90포', '90캡슐', '대용량'], reason: '넉넉한 구성' },
    { value: 'try', label: '일단 한 달만 먹어 볼게요', match: ['1개월', '30일', '30포', '30캡슐'], reason: '한 달 체험' },
  ],
});

export const healthItems: Item[] = [
  {
    slug: 'probiotics',
    category: 'health',
    name: '유산균',
    tagline: '매일 한 포, 속 편한 하루',
    baseKeyword: '유산균',
    // '락토핏 식물성'처럼 이름에 유산균이 안 적힌 대표 제품이 있다 (2026-11-27 확인)
    mustInclude: ['유산균', '프로바이오틱스', '프로바이오틱', '락토핏', '바이옴', '비피더스', '락토바실러스'],
    exclude: [...NOT_FOOD, '유아', '어린이', '키즈', '베이비', '요거트메이커', '발효기', '화장품', '크림'],
    extraKeywords: ['락토핏', '프로바이오틱스 유산균'],
    questions: [
      {
        id: 'target',
        exclusive: true,
        text: '누가 드실 건가요?',
        hint: '드실 분에 맞춰 구성을 따로 만든 제품이 많아요.',
        priority: 3,
        options: [
          { value: 'basic', label: '나 혼자, 장 건강 기본으로', keyword: '장건강', match: ['장건강', '프리바이오틱스', '신바이오틱스', '포스트바이오틱스'], reason: '장 건강 기본' },
          { value: 'women', label: '여성 전용 제품으로', keyword: '여성', match: ['여성', '우먼', '페미닌'], avoid: ['남성'], reason: '여성 전용' },
          { value: 'family', label: '온 가족이 함께', keyword: '가족', match: ['가족', '패밀리', '온가족'], reason: '온 가족용' },
        ],
      },
      {
        id: 'form',
        text: '어떤 형태가 편하세요?',
        priority: 2,
        options: [
          { value: 'powder', label: '가루를 털어 먹는 스틱', keyword: '분말', match: ['분말', '스틱', '파우더'], reason: '가루 스틱' },
          { value: 'capsule', label: '물과 삼키는 캡슐', keyword: '캡슐', match: ['캡슐', '알약'], reason: '캡슐' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      period(1),
      budget(20_000, 50_000),
    ],
    guide: {
      title: '유산균, 표시와 보관 방법부터 보세요',
      body: [
        '유산균은 제품마다 균 종류와 양, 보관 방법이 다릅니다. 포장에 "건강기능식품" 표시와 기능성 내용이 적혀 있는지 먼저 확인하세요.',
        '여행이나 출근길에 챙기려면 실온 보관 제품이 편하고, 아이와 함께 먹으려면 온 가족용이나 연령 표시를 확인하세요. 복용 중인 약이 있다면 전문가와 상의하세요.',
        '질문에 답하시면 드실 분과 형태에 맞는 유산균을 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'collagen',
    category: 'health',
    name: '콜라겐',
    tagline: '바르는 것만큼 챙겨 먹는 관리',
    baseKeyword: '콜라겐',
    mustInclude: ['콜라겐'],
    // '팩' 한 글자는 "더마팩토리"까지 걸러내므로 쓰지 않는다 (2026-11-27 확인)
    exclude: [...NOT_FOOD, '크림', '마스크팩', '시트마스크', '세럼', '토너', '샴푸', '앰플 화장품', '패치', '아이크림', '미스트'],
    extraKeywords: ['콜라겐 펩타이드'],
    questions: [
      {
        id: 'form',
        exclusive: true,
        text: '어떤 형태가 편하세요?',
        priority: 3,
        options: [
          { value: 'powder', label: '물에 타거나 털어 먹는 분말', keyword: '분말', match: ['분말', '스틱', '파우더'], reason: '가루 스틱' },
          { value: 'drink', label: '마시는 앰플 · 젤리', keyword: '젤리', match: ['젤리', '드링크', '마시는', '앰플', '샷'], reason: '마시는 앰플·젤리' },
          { value: 'tablet', label: '삼키는 알약', keyword: '캡슐', match: ['캡슐', '타블렛', '알약'], reason: '캡슐' },
        ],
      },
      {
        id: 'type',
        text: '더 챙기고 싶은 점이 있나요?',
        priority: 2,
        options: [
          { value: 'lowmol', label: '분자가 작은 저분자 콜라겐', keyword: '저분자', match: ['저분자', '펩타이드', '트리펩타이드'], reason: '저분자 콜라겐' },
          { value: 'plus', label: '비타민C · 히알루론산도 함께', keyword: '히알루론산', match: ['히알루론산', '비타민c', '엘라스틴'], reason: '함께 든 성분' },
          { value: 'any', label: '없어요' },
        ],
      },
      period(1),
      budget(20_000, 35_000),
    ],
    guide: {
      title: '콜라겐, 형태와 함께 든 성분을 보세요',
      body: [
        '콜라겐은 분말, 마시는 앰플, 알약처럼 형태가 다양합니다. 매일 꾸준히 먹을 수 있는 형태를 고르는 것이 가장 중요합니다.',
        '포장의 "건강기능식품" 표시와 기능성 문구, 하루 섭취량을 확인하세요. 비타민C나 히알루론산이 함께 든 제품도 많습니다.',
        '질문에 답하시면 형태와 취향에 맞는 콜라겐을 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'multivitamin',
    category: 'health',
    name: '종합비타민',
    tagline: '바쁜 날에도 기본은 챙기게',
    baseKeyword: '종합비타민',
    // '센트룸 실버 우먼 50+ 타블렛'처럼 이름에 비타민이 안 적힌 대표 제품이 있다 (2026-11-27 확인)
    mustInclude: ['비타민', '멀티', '센트룸', '얼라이브', '뉴트리라이트', '솔가', '네이처메이드', '종합영양제'],
    exclude: [...NOT_FOOD, '유아', '어린이', '키즈', '베이비', '구미 어린이', '크림', '세럼', '토너', '샴푸', '앰플 화장품', '샤워기'],
    extraKeywords: ['멀티비타민', '종합비타민 여성', '종합비타민 남성'],
    questions: [
      {
        id: 'target',
        exclusive: true,
        text: '누가 드실 건가요?',
        hint: '드실 분에 맞춰 구성을 따로 만든 제품이 많아요.',
        priority: 3,
        options: [
          { value: 'women', label: '나를 위한 여성용', keyword: '여성', match: ['여성', '우먼', 'women', 'woman'], avoid: ['남성'], reason: '여성용' },
          { value: 'meno', label: '40대 이후 갱년기 시기', keyword: '갱년기', match: ['갱년기', '폐경', '메노', '40대', '50대'], reason: '40대 이후 시기' },
          { value: 'family', label: '가족이 함께', keyword: '가족', match: ['가족', '패밀리'], reason: '온 가족용' },
        ],
      },
      {
        id: 'form',
        text: '어떻게 드시는 게 편하세요?',
        priority: 2,
        options: [
          { value: 'once', label: '하루 한 알로 끝', keyword: '1일1정', match: ['1일1정', '하루한알', '하루 한알', '원데이', '1일 1정'], reason: '하루 한 알' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      period(1),
      budget(20_000, 50_000),
    ],
    guide: {
      title: '종합비타민, 내 시기에 맞는 구성으로',
      body: [
        '종합비타민은 연령과 성별에 맞춰 구성이 다릅니다. 여성용, 40대 이후용처럼 나에게 맞는 표시가 있는 제품을 고르세요.',
        '다른 영양제를 함께 드신다면 성분이 겹치지 않는지 확인하고, 복용 중인 약이 있다면 전문가와 상의하세요.',
        '질문에 답하시면 드실 분과 방식에 맞는 종합비타민을 찾아 드립니다.',
      ],
    },
  },
];
