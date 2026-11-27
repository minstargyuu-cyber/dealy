import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { writeSnapshot } from '@/lib/coupang/snapshot';
import { CATEGORIES, getItem } from '@/lib/quiz';
import { AI_PICKS, GROCERY_KEY, HERO_SLIDES, SHORTCUTS, nextGoldboxChange, pickPhoto } from './data';
import { seedKeywords } from '@/lib/coupang/keywords';

const HOUR = 3_600_000;
const kst = (iso: string) => Date.parse(iso + '+09:00');

describe('다음 골드박스 교체 시각', () => {
  it('07:29:59면 1초 남는다', () => {
    expect(nextGoldboxChange(kst('2026-11-21T07:29:59'))).toBe(kst('2026-11-21T07:30:00'));
  });
  it('07:30:00 정각이면 다음 날 07:30', () => {
    expect(nextGoldboxChange(kst('2026-11-21T07:30:00'))).toBe(kst('2026-11-21T07:30:00') + 24 * HOUR);
  });
  it('밤 11시면 다음 날 07:30', () => {
    expect(nextGoldboxChange(kst('2026-11-21T23:00:00'))).toBe(kst('2026-11-22T07:30:00'));
  });
});

describe('대표 사진 고르기', () => {
  let dir: string;
  let file: string;
  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'home-'));
    file = path.join(dir, 's.json');
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));
  const p = (id: string, image: string) => ({ id, name: id, price: 1000, image, url: 'https://link.coupang.com/' + id, isRocket: true });

  it('이미지가 빈 상품은 건너뛰고 다음 상품을 고른다', () => {
    writeSnapshot({ version: 1, calls: [], entries: { 노트북: { at: 1, products: [p('a', ''), p('b', 'https://img/b.jpg')] } } }, file);
    expect(pickPhoto(['노트북'], file)?.id).toBe('b');
  });
  it('앞 키에 없으면 다음 키에서 찾는다', () => {
    writeSnapshot({ version: 1, calls: [], entries: { 'best:1016': { at: 1, products: [p('c', 'https://img/c.jpg')] } } }, file);
    expect(pickPhoto(['노트북', 'best:1016'], file)?.id).toBe('c');
  });
  it('이름 조건을 주면 그 말이 들어간 상품만 고른다', () => {
    const named = (id: string, name: string) => ({ ...p(id, 'https://img/' + id + '.jpg'), name });
    writeSnapshot({ version: 1, calls: [], entries: { 'best:1016': { at: 1, products: [named('a', '에어팟 5'), named('b', '쿠쿠 전자레인지 20L')] } } }, file);
    expect(pickPhoto(['best:1016'], file, ['밥솥', '전자레인지'])?.id).toBe('b');
    expect(pickPhoto(['best:1016'], file, ['오븐'])).toBeNull();
  });
  it('아무 키도 없으면 null', () => {
    writeSnapshot({ version: 1, calls: [], entries: {} }, file);
    expect(pickPhoto(['노트북'], file)).toBeNull();
  });
});

describe('홈 바로가기와 AI 추천 카드', () => {
  const valid = (href: string) =>
    href.startsWith('/quiz/') ? Boolean(getItem(href.slice(6))) : href.startsWith('/') && (href === '/deals' || href === '/ai' || href === '/concern' || href.slice(1) in CATEGORIES);

  it('카테고리별 상품 찾기: 정해 둔 순서, 서비스 칸 외에는 모두 누끼 사진', () => {
    expect(SHORTCUTS.map((s) => s.label)).toEqual(['오늘의 초특가', 'AI 추천', 'SNS 핫템', '선물', '노트북', '게이밍', '스킨케어', '영양제', '주방가전', '생활가전', '장보기', '고민 해결']);
    expect(SHORTCUTS.filter((s) => s.special).map((s) => s.label)).toEqual(['오늘의 초특가', 'AI 추천', 'SNS 핫템', '고민 해결']);
    for (const s of SHORTCUTS) {
      expect(valid(s.href) || s.href === '/grocery' || s.href === '/sns', s.href).toBe(true);
      if (!s.special) {
        expect(s.image, s.label).toMatch(/^\/images\/cut\/.+\.png$/);
        expect(fs.existsSync(path.join(process.cwd(), 'public', s.image!)), s.image).toBe(true);
      }
    }
  });

  it('AI 추천 카드는 제품 중심 4개이고 모두 실제 경로', () => {
    expect(AI_PICKS.map((p) => p.label)).toEqual(['노트북·컴퓨터', '선물', '스킨케어·화장품', '방향제·디퓨저']);
    for (const pk of AI_PICKS) {
      expect(valid(pk.href), pk.href).toBe(true);
      expect(fs.existsSync(path.join(process.cwd(), 'public', pk.image)), pk.image).toBe(true);
    }
    expect(AI_PICKS.find((p) => p.label === '방향제·디퓨저')?.image).toBe('/images/diffuser.webp');
  });
});

describe('첫 화면 배너 슬라이드', () => {
  it('AI 추천 → 크리스마스 선물 → 가전 → 장보기 순서, 배경은 사진 한 장', () => {
    expect(HERO_SLIDES.map((s) => s.href)).toEqual(['/ai', '/concern/christmas-couple-gift', '/home', '/grocery']);
    for (const s of HERO_SLIDES) {
      expect(s.bg).toMatch(/^\/images\/hero\//);
      expect(fs.existsSync(path.join(process.cwd(), 'public', s.bg)), s.bg).toBe(true);
      // 버튼 아래 바로가기: 배너가 허전하지 않게 배너마다 3개 이상
      expect(s.chips.length).toBeGreaterThanOrEqual(3);
      for (const c of s.chips) {
        expect(c.label.length).toBeGreaterThan(0);
        expect(c.href).toMatch(/^\//);
      }
    }
  });
  it('장보기용 신선식품 베스트는 매일 받는다', () => {
    expect(seedKeywords().find((s) => s.keyword === GROCERY_KEY)?.minAgeMs).toBe(24 * 60 * 60 * 1000);
  });
});
