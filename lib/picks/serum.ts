import { AMORE } from './amore';
import type { Pick } from './types';

const CHECKED = '2026-11-17';

/** 세럼·앰플: 질문 id는 concern / skin / texture / budget */
export const serumPicks: Pick[] = [
  {
    id: 'innisfree-greentea-serum',
    item: 'serum',
    brand: '이니스프리',
    name: '그린티 씨드 히알루론산 세럼',
    search: '이니스프리 그린티 씨드 히알루론산 세럼',
    must: ['이니스프리', '그린티', '히알루론산', '세럼'],
    not: ['세트', '기획', '리필', '마스크', '아이', '+'],
    fits: { concern: ['moisture'], skin: ['combo', 'oily', 'dry'], texture: ['light'] },
    avoid: { texture: ['rich'] },
    facts: [
      '전성분에 히알루론산 성분과 녹차씨오일, 판테놀, 스쿠알란이 들어 있어요',
      '세안 후나 에센스 단계에 바르는 80ml 세럼이에요',
      '제조사가 밝힌 권장 피부: 모든 피부',
    ],
    pitch: {
      concern: { moisture: '수분을 채우는 데 맞춘 세럼이라 속당김이 채워진다는 평이 많아요' },
      skin: {
        combo: '끈적임 없이 빨리 흡수돼 번들거리는 부위에도 부담이 적다는 평이 많아요',
        oily: '가벼운 제형이라 지성 피부도 끈적임 없이 쓴다는 평이 많아요',
        dry: '속건조가 채워진다는 평이 많아요',
      },
      texture: { light: '물처럼 가볍게 펴지고 빠르게 스며드는 제형이에요' },
    },
    warn: {
      skin: { sensitive: '레몬껍질오일 같은 향을 내는 성분이 들어 있어요. 향에 예민하시면 확인해 보세요' },
    },
    caution: ['아주 건조한 피부에는 이것만으로 보습이 가볍게 느껴질 수 있어요'],
    voices: ['끈적임 없이 빨리 흡수돼요', '속건조가 채워져요', '가볍게 발려요'],
    source: AMORE(57041),
    checked: CHECKED,
  },
  {
    id: 'laneige-waterbank-serum',
    item: 'serum',
    brand: '라네즈',
    name: '워터뱅크 블루 히알루로닉 세럼',
    search: '라네즈 워터뱅크 블루 히알루로닉 세럼',
    must: ['라네즈', '워터뱅크', '히알루로닉', '세럼'],
    not: ['세트', '기획', '2종', '스텝', '+'],
    fits: { concern: ['moisture'], skin: ['dry', 'sensitive', 'combo'], texture: ['light'] },
    facts: [
      '제조사가 밝힌 권장 피부: 모든 피부 (건조, 장벽 손상, 민감)',
      '전성분에 히알루론산 성분과 스쿠알란, 베타글루칸이 들어 있어요',
      '토너나 로션 다음에 바르는 50ml 세럼이에요',
    ],
    pitch: {
      concern: { moisture: '속이 건조한 날에도 촉촉함이 오래간다는 평이 많은 수분 세럼이에요' },
      skin: {
        dry: '제조사가 건조한 피부용으로 안내하는 제품이에요',
        sensitive: '제조사가 민감 피부에도 쓸 수 있다고 안내해요',
        combo: '무겁거나 번들거리지 않는다는 평이 많아요',
      },
      texture: { light: '투명하고 가볍게 펴지는 세럼이에요' },
    },
    warn: {
      skin: { sensitive: '향료가 들어 있어요. 향에 예민하시면 먼저 소량으로 확인해 보세요' },
    },
    caution: ['향료가 들어 있어요'],
    voices: ['끈적임 없이 촉촉해요', '화장 전에 발라도 밀리지 않아요'],
    source: AMORE(50850),
    checked: CHECKED,
  },
  {
    id: 'innisfree-vitac-serum',
    item: 'serum',
    brand: '이니스프리',
    name: '비타C 그린티 엔자임 잡티 토닝 세럼',
    search: '이니스프리 비타C 그린티 엔자임 잡티 토닝 세럼',
    must: ['이니스프리', '그린티', '엔자임', '토닝세럼'],
    not: ['세트', '기획', '이엑스', '마스크', '+'],
    fits: { concern: ['tone'], skin: ['combo', 'oily', 'dry'], texture: ['light'] },
    facts: [
      '「화장품법」에 따른 기능성 화장품 심사를 받은 제품이에요',
      '비타민C 유도체(3-O-에틸아스코빅애씨드)가 2% 들어 있어요',
      '전성분에 나이아신아마이드, 판테놀, 스쿠알란도 들어 있어요',
    ],
    pitch: {
      concern: { tone: '잡티와 칙칙한 톤을 겨냥한 비타민C 세럼이에요. 꾸준히 썼더니 톤이 맑아 보였다는 평이 많아요' },
      skin: {
        combo: '빠르게 흡수되고 끈적임이 없다는 평이 많아요',
        oily: '가벼운 제형이라 지성 피부도 부담 없이 쓴다는 평이 많아요',
        dry: '끈적임 없이 촉촉하다는 평이 많아요',
      },
      texture: { light: '가볍게 스며드는 제형이에요' },
    },
    warn: {
      skin: { sensitive: '비타민C 유도체가 들어 있어요. 예민하시면 먼저 소량으로 확인해 보세요' },
    },
    caution: ['톤 관리는 시간이 걸려요. 한두 번 써서는 차이를 느끼기 어려워요'],
    voices: ['가볍게 흡수돼요', '꾸준히 쓰니 톤이 맑아 보여요'],
    source: AMORE(57930),
    checked: CHECKED,
  },
  {
    id: 'aestura-acica-serum',
    item: 'serum',
    brand: '에스트라',
    name: '에이시카365 흔적진정세럼',
    search: '에스트라 에이시카365 흔적 진정 세럼',
    must: ['에스트라', '에이시카', '진정세럼'],
    not: ['세트', '기획', '더블', '+'],
    fits: { concern: ['calm'], skin: ['sensitive', 'combo', 'oily'], texture: ['light'] },
    facts: [
      '전성분에 병풀 유래 성분(마데카소사이드, 아시아티코사이드)과 나이아신아마이드가 들어 있어요',
      '전성분표에 향료가 없어요',
      '「화장품법」에 따른 기능성 화장품 심사를 받은 제품이에요',
    ],
    pitch: {
      concern: { calm: '붉은 기와 트러블로 예민해진 피부를 편안하게 하려는 분께 맞춘 세럼이에요' },
      skin: {
        sensitive: '전성분표에 향료가 없고, 민감한 피부도 편안했다는 평이 많아요',
        combo: '묽은 제형이라 번들거림이 적다는 평이 많아요',
        oily: '가볍게 흡수돼 지성 피부도 부담이 적다는 평이 많아요',
      },
      texture: { light: '묽고 가볍게 스며드는 세럼이에요' },
    },
    caution: ['보습감은 가벼운 편이라 건조한 피부는 크림을 함께 쓰시는 게 좋아요'],
    voices: ['붉은 기가 편안해져요', '촉촉하게 흡수돼요', '민감한 피부에도 순해요'],
    source: AMORE(63996),
    checked: CHECKED,
  },
  {
    id: 'iope-retinol-bounce',
    item: 'serum',
    brand: '아이오페',
    name: '레티놀 슈퍼 바운스 세럼',
    search: '아이오페 레티놀 슈퍼 바운스 세럼',
    must: ['아이오페', '레티놀', '슈퍼바운스', '세럼'],
    not: ['기획', '기프트', '올리브영', '+', '50ml'],
    fits: { concern: ['wrinkle'], skin: ['combo', 'dry', 'oily'] },
    facts: [
      '「화장품법」에 따른 기능성 화장품 심사를 받은 제품이에요',
      '레티놀(509 IU/g)과 펩타이드, 스쿠알란, 시어버터가 들어 있어요',
      '제조사 안내: 아침에 쓸 때는 마지막에 꼭 자외선 차단제를 바르세요',
    ],
    pitch: {
      concern: { wrinkle: '주름·탄력 관리용 레티놀 세럼이에요. 레티놀 입문용으로 쓰는 분이 많아요' },
      skin: {
        combo: '번들거림이 적어 레티놀 제품이 무거웠던 분도 편했다는 평이 있어요',
        dry: '스쿠알란, 시어버터가 들어 있어 보습감이 있어요',
        oily: '끈적임 없이 빠르게 흡수된다는 평이 많아요',
      },
    },
    warn: {
      skin: { sensitive: '레티놀이 들어 있어요. 예민하시면 먼저 소량으로 확인해 보세요' },
    },
    caution: ['레티놀 제품이라 낮에는 자외선 차단제를 꼭 함께 써야 해요', '30ml라 다른 세럼보다 양이 적어요'],
    voices: ['자극이 적어요', '번들거리지 않아요', '피부결이 매끈해진 느낌이에요'],
    source: AMORE(70643),
    checked: CHECKED,
  },
];
