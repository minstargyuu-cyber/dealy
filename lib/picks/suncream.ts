import { AMORE } from './amore';
import type { Pick } from './types';

const CHECKED = '2026-11-17';
const SET = ['세트', '기획', '추가구성', 'x2', 'x3', '2개', '3개'];

/** 선크림: 질문 id는 skin / finish / type / budget */
export const suncreamPicks: Pick[] = [
  {
    id: 'aestura-uv-barrier',
    item: 'suncream',
    brand: '에스트라',
    name: '더마UV365 장벽수분 무기자차 선크림',
    search: '에스트라 더마UV365 장벽수분 무기자차 선크림',
    must: ['에스트라', '장벽수분', '무기자차'],
    not: SET,
    fits: { skin: ['sensitive', 'dry', 'combo'], finish: ['moist'], type: ['mineral'] },
    facts: [
      '자외선 차단 성분이 징크옥사이드 하나뿐인 무기자차예요 (SPF50+ PA++++)',
      '전성분에 세라마이드와 히알루론산 성분이 들어 있고, 전성분표에 향료가 없어요',
      '아모레몰 구매자 중 건성이 31%, 복합성이 30%예요',
    ],
    pitch: {
      skin: {
        sensitive: '전성분표에 향료가 없고, 눈시림이 없었다는 평이 많아요',
        dry: '보습 성분을 함께 넣은 선크림이라 건조한 피부도 편안했다는 평이 많아요',
        combo: '구매자 셋 중 한 명이 복합성 피부예요',
      },
      finish: { moist: '이름처럼 수분감을 내세운 선크림이에요' },
      type: { mineral: '차단 성분이 무기자차(징크옥사이드)뿐이라 "순한 것"을 찾는 분께 맞아요' },
    },
    warn: {
      finish: { matte: '유분기가 느껴진다는 후기도 있어요. 보송한 마무리를 원하시면 아쉬울 수 있어요' },
    },
    caution: ['무기자차라 바르는 양이 많으면 살짝 하얗게 뜰 수 있어요'],
    voices: ['부드럽게 발리고 흡수돼요', '눈이 시리지 않아요', '예민한 피부에도 편안해요'],
    source: AMORE(69497),
    checked: CHECKED,
  },
  {
    id: 'aestura-uv-redcalm-toneup',
    item: 'suncream',
    brand: '에스트라',
    name: '더마UV365 레드진정 톤업 선크림',
    search: '에스트라 더마UV365 레드진정 톤업 선크림',
    must: ['에스트라', '레드진정', '톤업'],
    not: SET,
    fits: { skin: ['sensitive', 'combo', 'dry'], finish: ['toneup'] },
    facts: [
      '피부 톤을 정돈하는 색소(산화철)가 들어 있는 톤업 선크림이에요 (SPF50+ PA++++)',
      '전성분표에 향료가 없어요',
      '아모레몰 구매자 중 복합성이 33%, 건성이 28%예요',
    ],
    pitch: {
      skin: {
        sensitive: '전성분표에 향료가 없고, 붉은 기가 가려져 좋다는 평이 많아요',
        combo: '구매자 중 복합성 피부가 가장 많아요',
        dry: '촉촉하게 밀착된다는 평이 많아요',
      },
      finish: { toneup: '붉은 기를 가리면서 톤을 밝혀 주는 톤업 선크림이에요' },
    },
    warn: {
      type: {
        mineral: '무기자차 성분과 함께 유기자차 성분도 들어 있어요',
      },
    },
    caution: ['색이 들어 있어 피부 톤에 따라 얼굴이 떠 보일 수 있어요'],
    voices: ['붉은 기가 자연스럽게 가려져요', '하얗게 뜨는 게 적어요', '눈시림이 적어요'],
    source: AMORE(57229),
    checked: CHECKED,
  },
  {
    id: 'laneige-uv-barrier',
    item: 'suncream',
    brand: '라네즈',
    name: '워터뱅크 UV 베리어 선크림',
    search: '라네즈 워터뱅크 유브이 베리어 선크림',
    must: ['라네즈', '워터뱅크', '베리어', '선크림'],
    not: SET,
    fits: { skin: ['dry', 'combo'], finish: ['moist'], type: ['chemical'] },
    avoid: { type: ['mineral'] },
    facts: [
      '유기자차 선크림이에요 (SPF50+ PA++++)',
      '전성분에 히알루론산 성분이 여러 가지 들어 있어요',
      '아모레몰 구매자 중 건성이 26%, 복합성이 25%예요',
    ],
    pitch: {
      skin: {
        dry: '수분 세럼 같은 제형이라 건조한 피부에도 촉촉함이 오래간다는 평이 많아요',
        combo: '가볍게 밀착되어 번들거림이 적다는 평이 많아요',
      },
      finish: { moist: '세럼처럼 촉촉하게 발리는 선크림이에요' },
      type: { chemical: '유기자차라 하얗게 뜨지 않는다는 평이 많아요' },
    },
    warn: {
      skin: { sensitive: '향료가 들어 있어요. 향에 예민하시면 먼저 소량으로 확인해 보세요' },
      finish: { matte: '촉촉한 쪽이라 보송한 마무리를 원하시면 아쉬울 수 있어요' },
    },
    caution: ['향료가 들어 있어요'],
    voices: ['하얗게 뜨지 않아요', '가볍고 촉촉해요', '눈이 시리지 않아요'],
    source: AMORE(64558),
    checked: CHECKED,
  },
  {
    id: 'innisfree-hyaluron-sun',
    item: 'suncream',
    brand: '이니스프리',
    name: '히알루론 수분 선크림',
    search: '이니스프리 히알루론 수분 선크림',
    must: ['이니스프리', '히알루론', '수분선크림'],
    not: SET,
    fits: { skin: ['combo', 'dry'], finish: ['moist'], type: ['chemical'] },
    avoid: { type: ['mineral'] },
    facts: [
      '유기자차 선크림이에요 (SPF50+ PA++++)',
      '전성분에 히알루론산 성분과 나이아신아마이드, 판테놀이 들어 있어요',
      '아모레몰 구매자 중 복합성이 38%, 건성이 30%예요',
    ],
    pitch: {
      skin: {
        combo: '구매자 중 복합성 피부가 가장 많아요',
        dry: '수분 에센스 제형이라 촉촉하다는 평이 많아요',
      },
      finish: { moist: '에센스처럼 촉촉하게 마무리되는 선크림이에요' },
      type: { chemical: '하얗게 뜨지 않고 화장 전에 밀리지 않는다는 평이 많아요' },
    },
    warn: {
      skin: { sensitive: '라벤더 오일 같은 향을 내는 성분이 들어 있어요. 향에 예민하시면 확인해 보세요' },
    },
    caution: ['보송한 마무리를 원하시면 촉촉하게 느껴질 수 있어요'],
    voices: ['하얗게 뜨지 않아요', '빨리 흡수돼요', '화장이 밀리지 않아요'],
    source: AMORE(57940),
    checked: CHECKED,
  },
  {
    id: 'illiyoon-easywash-sun',
    item: 'suncream',
    brand: '일리윤',
    name: '저자극 이지워시 선크림',
    search: '일리윤 저자극 이지워시 선크림',
    must: ['일리윤', '이지워시', '선크림'],
    not: SET,
    fits: { skin: ['combo', 'dry'], type: ['chemical'] },
    avoid: { type: ['mineral'] },
    facts: [
      '150ml 대용량 펌프형 유기자차 선크림이에요 (SPF50+ PA++++)',
      '제조사가 "1차 클렌징으로 말끔하게 씻기는" 선크림으로 소개해요',
      '아모레몰 구매자 중 복합성이 33%, 건성이 29%예요',
    ],
    pitch: {
      skin: {
        combo: '로션처럼 가볍게 발려 끈적임이 적다는 평이 많아요',
        dry: '로션 제형이라 건조한 피부에도 부담 없이 발린다는 평이 많아요',
      },
      type: { chemical: '하얗게 뜨지 않고 끈적이지 않는다는 평이 많아요' },
    },
    warn: {
      skin: { sensitive: '향료가 들어 있어요. 향에 예민하시면 먼저 소량으로 확인해 보세요' },
    },
    caution: ['얼굴에만 조금씩 쓰시기엔 양이 많은 대용량이에요'],
    voices: ['하얗게 뜨지 않아요', '끈적이지 않아요', '잘 씻겨요'],
    source: AMORE(44987),
    checked: CHECKED,
  },
];
