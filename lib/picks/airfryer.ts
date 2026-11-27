import type { Pick } from './types';

const HIMART = (no: string) => ({
  label: '롯데하이마트 사양표',
  url: `https://www.e-himart.co.kr/app/goods/goodsDetail?goodsNo=${no}`,
});
const CHECKED = '2026-11-17';

const CARE_UNKNOWN = {
  care: { easy: '바스켓을 식기세척기에 넣어도 되는지는 확인하지 못했어요. 상품 상세 설명에서 확인해 주세요' },
};

/** 에어프라이어: 질문 id는 family / shape / care / budget */
export const airfryerPicks: Pick[] = [
  {
    id: 'cuchen-3l',
    item: 'airfryer',
    brand: '쿠첸',
    name: '투명 미니 에어프라이어 3L',
    search: '쿠첸 에어프라이어 3L',
    must: ['쿠첸', '에어프라이어', '3L'],
    not: ['전자식'],
    fits: { family: ['small'], shape: ['basket'] },
    avoid: { family: ['mid', 'large'], shape: ['oven'], care: ['steel'] },
    facts: ['용량 3L, 서랍식 바스켓형', '소비전력 1200W', '온도는 최대 180℃까지', '안이 보이는 투명창'],
    pitch: {
      family: { small: '3L는 1~2명이 한 끼 먹을 양을 조리하기에 알맞은 크기예요' },
      shape: { basket: '서랍처럼 넣고 빼는 바스켓형이고, 투명창으로 익는 정도를 볼 수 있어요' },
    },
    warn: CARE_UNKNOWN,
    caution: ['최고 온도가 180℃라, 200℃로 조리하라는 냉동식품은 시간을 조금 더 잡아야 해요', '통닭 한 마리처럼 큰 재료는 들어가지 않아요'],
    source: HIMART('0022820399'),
    checked: CHECKED,
  },
  {
    id: 'cuchen-5l',
    item: 'airfryer',
    brand: '쿠첸',
    name: '에어프라이어 5L',
    search: '쿠첸 에어프라이어 5L',
    must: ['쿠첸', '에어프라이어', '5L'],
    not: ['전자식'],
    fits: { family: ['mid'], shape: ['basket'] },
    avoid: { family: ['small', 'large'], shape: ['oven'], care: ['steel'] },
    facts: ['용량 5L, 서랍식 바스켓형', '소비전력 1400W', '온도는 최대 200℃까지'],
    pitch: {
      family: { mid: '5L는 3~4명이 함께 먹을 양을 한 번에 조리하기에 넉넉한 크기예요' },
      shape: { basket: '서랍처럼 넣고 빼는 바스켓형이라 간식과 냉동식품에 편해요' },
    },
    warn: CARE_UNKNOWN,
    caution: ['안이 보이는 창이 있는지는 확인하지 못했어요', '여러 단으로 한 번에 조리하려면 오븐형이 더 맞아요'],
    source: HIMART('0022820395'),
    checked: CHECKED,
  },
  {
    id: 'cuckoo-8l',
    item: 'airfryer',
    brand: '쿠쿠',
    name: '에어프라이어 8L',
    search: '쿠쿠 에어프라이어 8L',
    must: ['쿠쿠', '에어프라이어', '8L'],
    fits: { family: ['large'], shape: ['basket'] },
    avoid: { family: ['small'], shape: ['oven'], care: ['steel'] },
    facts: ['용량 8L, 서랍식 바스켓형', '소비전력 1750W', '온도는 최대 200℃까지'],
    pitch: {
      family: {
        large: '8L는 바스켓형 가운데 큰 편이라 5명 이상이 먹을 양도 한 번에 조리할 수 있어요',
        mid: '3~4명에게는 넉넉한 크기라, 통닭이나 많은 양을 자주 하신다면 여유가 있어요',
      },
      shape: { basket: '대용량인데도 서랍처럼 넣고 빼는 바스켓형이에요' },
    },
    warn: CARE_UNKNOWN,
    caution: ['크기가 큰 만큼 놓을 자리를 먼저 재 보세요', '소비전력이 1750W라 전자레인지와 같은 멀티탭에 꽂지 않는 편이 안전해요'],
    source: HIMART('0027197773'),
    checked: CHECKED,
  },
];
