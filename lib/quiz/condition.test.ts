import { describe, expect, it } from 'vitest';
import { ALL_ITEMS, getItem, parseAnswers, visibleOptions } from '@/lib/quiz';
import { rankProducts, type Product } from '@/lib/recommend/filter';
import { isTrustedUsed, isUsed, isUsedGeneral } from './condition';

const p = (id: string, name: string, price = 900_000, isRocket = false): Product => ({
  id,
  name,
  price,
  image: 'x',
  url: 'https://link',
  isRocket,
});

// 2026-11-22 저장본에 실제로 있던 상품명
const LIST: Product[] = [
  p('new1', 'LG전자 그램15 코어i5 윈도우11 노트북 15Z90S', 1_100_000),
  p('win10', 'LG전자 PC그램 15Z960 i5 8G SSD256 Win10', 499_000),
  p('dsp', '전시몰닷컴 그램15 코어i7 윈도우11 설치완료, 화이트, 15ZB95N-i7-NP, 512GB, 16GB, WIN11 Pro', 1_199_000, true),
  p('refurb', '에이서 아스파이어 5 A515-56 i5 11세대 윈도우포함 가정용 사무용 노트북[리퍼코리아]', 799_000),
  p('mac', '중고 맥북 PRO 2019 터치바 16인치 i7-9750H 32G SSD 512GB 노트북', 757_000),
  p('bgrade', '레노버 중고 씽크패드 X1 Yoga Gen2 노트북(액정 키보드자국B급)', 799_000),
];

describe('상품 상태 알아보기', () => {
  it('중고·전시·리퍼·B급을 알아본다', () => {
    expect(isUsed('[B급 특가] Dell 27형 Ultrasharp 모니터')).toBe(true);
    expect(isUsed('픽셀 워치 2 LTE 리뉴얼')).toBe(true);
    expect(isUsed('삼성전자 LS22E45K AA급 22인치 모니터')).toBe(true);
    expect(isUsed('LG전자 그램15 노트북')).toBe(false);
  });

  it('화장품·선물 이름은 중고로 보지 않는다', () => {
    expect(isUsedGeneral('네이처리퍼블릭 수분크림')).toBe(false);
    expect(isUsedGeneral('루니브 레티놀 데일리 리뉴얼 세럼')).toBe(false);
    expect(isUsedGeneral('케이옵티마 여성지갑 10대여자학생 생일선물')).toBe(false);
    expect(isUsedGeneral('닌텐도 스위치 국내정발 s급 중고')).toBe(true);
  });

  it('큰 전문 업체나 로켓배송 중고만 믿는다', () => {
    expect(isTrustedUsed(LIST[2])).toBe(true); // 전시몰 (로켓)
    expect(isTrustedUsed(LIST[3])).toBe(true); // 리퍼코리아
    expect(isTrustedUsed(LIST[4])).toBe(false); // 개인 판매 중고 맥북
    expect(isTrustedUsed(LIST[0])).toBe(false); // 새 제품
  });
});

describe('노트북 새 제품 / 중고 질문', () => {
  const laptop = getItem('laptop')!;
  const base = { use: 'light', size: 'any', os: 'any', multi: 'no', budget: 'mid' };

  it('새 제품을 고르면 중고·전시·Win10 구형이 빠진다', () => {
    const answers = parseAnswers(laptop, { ...base, cond: 'new' })!;
    const ids = rankProducts(laptop, answers, LIST, null).map((x) => x.id);
    expect(ids).toEqual(['new1']);
  });

  it('중고를 고르면 믿을 만한 곳의 중고·전시만 나온다', () => {
    const answers = parseAnswers(laptop, { ...base, cond: 'used' })!;
    const ids = rankProducts(laptop, answers, LIST, null).map((x) => x.id).sort();
    expect(ids).toEqual(['dsp', 'refurb']);
  });

  it('상태 답이 없는 예전 주소는 새 제품으로 본다', () => {
    const answers = parseAnswers(laptop, base)!;
    expect(answers.cond).toBe('new');
  });
});

describe('아이 선물', () => {
  const kids = getItem('gift-kids')!;
  // 2026-11-22 저장본에 실제로 있던 상품명
  const list: Product[] = [
    p('muffler', '아기 유아 아동 키즈 머플러 목도리 넥워머 어린이집 유치원 답례품 선물, 1개, 10개세트', 23_990),
    p('gloves', '유아 장갑 어린이집 유치원 생일 답례품 선물 세트, 8개, 곰돌이 토끼', 19_990),
    p('block', '미마루 월드 자석블록 KC인증 자석 블럭 피큐어 세트 대용량 장난감 패키지', 58_990),
    p('rattle', '압소바 티노 딸랑이 6종 인형 치발기 세트 출산선물 백일선물', 35_500),
    p('duplo', '레고 10914 듀플로 디럭스 브릭 박스', 52_100),
  ];

  it('1~3세: 단체 답례품·자석블록은 빼고 유아용 장난감만', () => {
    const answers = parseAnswers(kids, { age: 'toddler', kind: 'toy', sex: 'any', budget: 'mid' })!;
    const ids = rankProducts(kids, answers, list, null).map((x) => x.id);
    expect(ids).toEqual(['duplo']);
  });

  it('돌 전 아기: 아기용이라고 적힌 것만', () => {
    const answers = parseAnswers(kids, { age: 'baby', kind: 'toy', sex: 'any', budget: 'mid' })!;
    const ids = rankProducts(kids, answers, list, null).map((x) => x.id);
    expect(ids).toEqual(['rattle']);
  });
});

describe('보여 줄 답변 고르기 (hideWhen)', () => {
  it('숨김 규칙이 가리키는 질문과 답이 실제로 있다', () => {
    for (const item of ALL_ITEMS) {
      for (const q of item.questions) {
        for (const o of q.options) {
          for (const rule of o.hideWhen ?? []) {
            const target = item.questions.find((x) => x.id === rule.question);
            expect(target, `${item.slug}/${q.id}/${o.value} → ${rule.question}`).toBeTruthy();
            for (const v of rule.is) {
              expect(target!.options.some((x) => x.value === v), `${item.slug} ${rule.question}=${v}`).toBe(true);
            }
          }
        }
      }
    }
  });

  it('어떤 답을 골라도 다음 질문에 고를 것이 남는다', () => {
    for (const item of ALL_ITEMS) {
      const first = item.questions.filter((q) => q.id !== 'budget');
      for (const q of first) {
        for (const o of q.options) {
          const answers = { [q.id]: o.value };
          for (const other of item.questions) {
            expect(visibleOptions(other, answers).length, `${item.slug} ${q.id}=${o.value} → ${other.id}`).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it('스마트워치: 애플·갤럭시워치에는 최저 예산 구간을 보여 주지 않는다', () => {
    const w = ALL_ITEMS.find((i) => i.slug === 'smartwatch')!;
    const bq = w.questions.find((q) => q.id === 'budget')!;
    const vals = (phone: string) => visibleOptions(bq, { phone }).map((o) => o.value);
    expect(vals('iphone')).toEqual(['mid', 'high']);
    expect(vals('galaxy')).toEqual(['mid', 'high']);
    expect(vals('sport')).toEqual(['low', 'mid']);
    expect(vals('band')).toEqual(['low']);
  });

  it('스마트워치에 운동 특화 워치 선택지가 있다', () => {
    const w = ALL_ITEMS.find((i) => i.slug === 'smartwatch')!;
    const sport = w.questions.find((q) => q.id === 'phone')!.options.find((o) => o.value === 'sport')!;
    expect(sport.need).toContain('가민');
    expect(sport.need).toContain('garmin');
    expect(sport.solo).toBe(true);
  });
});
