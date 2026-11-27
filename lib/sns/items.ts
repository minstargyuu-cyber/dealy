/**
 * SNS 핫템: 짧은 세로 영상 + 그 영상 속 상품.
 *
 * 새 영상 올리는 법
 * 1) 영상 파일(mp4, 세로 9:16)을 public/videos/ 에 넣고 video: { file: '/videos/파일이름.mp4' }
 *    또는 유튜브 쇼츠라면 주소의 영상 ID만: video: { youtube: 'abcdEFGhijk' }
 * 2) product.keyword 에 상품 검색어를 쓴다. 저장본에서 그 검색어로 받은 상품 중 1위가 붙는다
 *    (처음 쓰는 검색어는 다음 갱신 때 받아 온다). 엉뚱한 상품이 붙으면 match 에 이름에 꼭 들어갈 말을 쓴다.
 * 3) 맨 위에 쓴 것이 가장 먼저 나온다.
 *
 * 주의: 남이 올린 틱톡·릴스 영상을 내려받아 다시 올리면 저작권 문제가 됩니다.
 * 직접 찍은 영상, 허락받은 영상, 또는 유튜브 쇼츠(퍼가기)를 써 주세요.
 */
export type SnsVideo = { file: string; poster?: string } | { youtube: string };

export type SnsItem = {
  /** 주소에 쓰는 이름 (영문·숫자·-) */
  id: string;
  /** 영상 위에 크게 나오는 한 줄 */
  title: string;
  /** 한두 줄 설명 */
  caption: string;
  /** 출처 표시 (예: '@dealy 직접 촬영') */
  credit?: string;
  /** 없으면 상품 사진으로 대신 보여 준다 (영상 준비 중) */
  video?: SnsVideo;
  product: { keyword: string; match?: string[] };
  /** 올린 날 (YYYY-MM-DD) */
  date: string;
};

export const SNS_ITEMS: SnsItem[] = [
  {
    id: 'diffuser-mood',
    title: '집들이 갔다가 다들 물어본 그 향',
    caption: '현관에 하나 두면 집 냄새가 달라져요. 연말 선물로도 많이 찾아요.',
    product: { keyword: '디퓨저', match: ['디퓨저'] },
    date: '2026-11-22',
  },
  {
    id: 'electric-blanket',
    title: '올겨울 난방비 아끼는 사람들 침대 위',
    caption: '보일러 온도는 낮추고 잘 때만 따뜻하게. 요즘 가장 많이 담는 겨울템이에요.',
    product: { keyword: '전기요', match: ['전기요', '전기장판', '전기매트'] },
    date: '2026-11-22',
  },
];

/** 저장본에 미리 받아 둘 검색어 */
export function snsKeywords(): string[] {
  return [...new Set(SNS_ITEMS.map((s) => s.product.keyword))];
}
