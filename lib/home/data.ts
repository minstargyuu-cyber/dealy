import { readSnapshot, SNAPSHOT_PATH } from '@/lib/coupang/snapshot';
import type { Product } from '@/lib/recommend/filter';

export { isGoldboxFresh, nextGoldboxChange } from './time';

/** 신선식품(달걀·우유·채소) 카테고리 베스트 */
export const GROCERY_KEY = 'best:1012';

/** 저장본에서 keys 순서대로 찾아, 사진과 링크가 있는 첫 상품. match를 주면 이름에 그중 하나가 든 상품만 */
export function pickPhoto(keys: string[], file = SNAPSHOT_PATH, match?: string[]): Product | null {
  const entries = readSnapshot(file).entries;
  const ok = (name: string) => !match || match.some((w) => name.includes(w));
  for (const k of keys) {
    const hit = entries[k]?.products.find((p) => p.image && p.url && ok(p.name));
    if (hit) return hit;
  }
  return null;
}

export type IconName = 'zap' | 'quiz' | 'heart' | 'pill' | 'search' | 'clock' | 'shield' | 'bulb' | 'refresh' | 'chevron' | 'menu' | 'play';

/** 누끼 딴 상품 사진 (public/images/cut, scratchpad의 cutout.py로 만든다) */
const cut = (name: string) => `/images/cut/${name}.png`;

export type Shortcut = {
  label: string;
  href: string;
  /** 누끼 딴 상품 사진 */
  image?: string;
  /** 사진 대신 쓰는 서비스 칸: 글자나 아이콘을 색 칸에 */
  special?: { text?: string; icon?: IconName; tone: 'brand' | 'dark' | 'heart' | 'sns' };
};

/** 첫 화면 "카테고리별 상품 찾기" */
export const SHORTCUTS: Shortcut[] = [
  { label: '오늘의 초특가', href: '/deals', special: { text: '%', tone: 'dark' } },
  { label: 'AI 추천', href: '/ai', special: { text: 'AI', tone: 'brand' } },
  { label: 'SNS 핫템', href: '/sns', special: { icon: 'play', tone: 'sns' } },
  { label: '선물', href: '/gift', image: cut('gift') },
  { label: '노트북', href: '/quiz/laptop', image: cut('laptop') },
  { label: '게이밍', href: '/quiz/gamingmouse', image: cut('gaming') },
  { label: '스킨케어', href: '/beauty', image: cut('skincare') },
  { label: '영양제', href: '/health', image: cut('supplement') },
  { label: '주방가전', href: '/quiz/ricecooker', image: cut('kitchen') },
  { label: '생활가전', href: '/home', image: cut('living') },
  { label: '장보기', href: '/grocery', image: cut('egg') },
  { label: '고민 해결', href: '/concern', special: { icon: 'heart', tone: 'heart' } },
];

/** /ai 카테고리 카드 사진 */
export const CATEGORY_IMAGES: Record<'gift' | 'digital' | 'beauty' | 'health' | 'home', string> = {
  gift: cut('gift'),
  digital: cut('laptop'),
  beauty: cut('skincare'),
  health: cut('supplement'),
  home: cut('kitchen'),
};

export type AiPick = { label: string; sub: string; href: string; image: string };

/** AI 맞춤 추천 칸의 제품 카드 4개 */
export const AI_PICKS: AiPick[] = [
  { label: '노트북·컴퓨터', sub: '인강·사무·게이밍까지', href: '/digital', image: cut('laptop') },
  { label: '선물', sub: '부모님·연인·친구 선물', href: '/gift', image: cut('gift') },
  { label: '스킨케어·화장품', sub: '피부 타입과 고민에 맞게', href: '/beauty', image: cut('skincare') },
  { label: '방향제·디퓨저', sub: '공간과 향에 맞게', href: '/quiz/diffuser', image: '/images/diffuser.webp' },
];

export type HeroSlide = {
  eyebrow: string;
  title: [string, string];
  sub: string;
  cta: string;
  href: string;
  /** 배경 사진 (public/images/hero). 무료 사진이며 출처는 같은 폴더의 출처.md */
  bg: string;
  /** 버튼 아래 바로가기. 배너가 허전해 보이지 않게 하고, 누를 곳을 늘린다 */
  chips: { label: string; href: string }[];
};

/**
 * 첫 화면 큰 배너 (왼쪽으로 넘어가는 슬라이드).
 * 배경은 Unsplash 무료 사진 한 장뿐이다. 누끼 딴 상품을 올리지 않는다 (2026-11-26 사용자 결정).
 * 왼쪽 절반에 글자가 앉으므로, 화면에서 흰 막(.hero-slide::before)을 덧씌워 가독성을 만든다.
 */
export const HERO_SLIDES: HeroSlide[] = [
  {
    eyebrow: '뭘 사야 할지 고민이라면?',
    title: ['AI 맞춤 상품 추천,', '질문 몇 가지면 끝'],
    sub: '상황과 예산에 맞는 상품을 고른 이유와 함께 보여 드려요',
    cta: 'AI 추천 시작하기',
    href: '/ai',
    chips: [
      { label: '노트북', href: '/quiz/laptop' },
      { label: '선물', href: '/gift' },
      { label: '스킨케어', href: '/beauty' },
      { label: '영양제', href: '/health' },
    ],
    bg: '/images/hero/ai.jpg',
  },
  {
    eyebrow: '크리스마스 · 연말',
    title: ['혼자 사긴 망설였던 것,', '연인 선물로 딱이에요'],
    sub: '5만~50만 원, 게임기부터 이어폰·화장품까지 골라 봤어요',
    cta: '연인 선물 보러 가기',
    href: '/concern/christmas-couple-gift',
    // 연말은 대목이라 받는 사람별 입구를 넓게 연다
    chips: [
      { label: '연인 선물', href: '/quiz/gift-partner' },
      { label: '아이 선물', href: '/concern/christmas-kids-gift' },
      { label: '부모님 선물', href: '/quiz/gift-parents' },
      { label: '친구 선물', href: '/quiz/gift-friend' },
      { label: '선물 전체 보기', href: '/gift' },
    ],
    bg: '/images/hero/xmas.jpg',
  },
  {
    eyebrow: '주방 · 생활가전',
    title: ['매일 쓰는 가전,', '제대로 고르고 싶다면'],
    sub: '가족 수와 쓰임새에 맞는 가전을 고른 이유와 함께 보여 드려요',
    cta: '가전 추천 받기',
    href: '/home',
    chips: [
      { label: '밥솥', href: '/quiz/ricecooker' },
      { label: '에어프라이어', href: '/quiz/airfryer' },
      { label: '청소기', href: '/quiz/vacuum' },
      { label: '가습기', href: '/quiz/humidifier' },
    ],
    bg: '/images/hero/appliance.jpg',
  },
  {
    eyebrow: '오늘 장보기',
    title: ['달걀·우유·채소,', '매일 사는 것만 모았어요'],
    sub: '지금 많이 사는 신선식품을 한눈에, 장보기 시간을 줄여 드려요',
    cta: '장보기 목록 보기',
    href: '/grocery',
    chips: [
      { label: '달걀', href: '/grocery?c=egg' },
      { label: '우유·유제품', href: '/grocery?c=milk' },
      { label: '채소', href: '/grocery?c=veg' },
      { label: '과일', href: '/grocery?c=fruit' },
    ],
    bg: '/images/hero/fresh.jpg',
  },
];