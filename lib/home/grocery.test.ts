import { describe, expect, it } from 'vitest';
import { GROCERY_GROUPS, inGroup } from './grocery';

const g = (key: string) => GROCERY_GROUPS.find((x) => x.key === key)!;

describe('장보기 분류', () => {
  it('엉뚱한 상품을 걸러낸다 (2026-11-27 실제 응답에서 나온 것들)', () => {
    expect(inGroup('[로켓프레시] 바나나맛우유', g('fruit'))).toBe(false);
    expect(inGroup('[로켓프레시] 바나나맛우유', g('milk'))).toBe(true);
    expect(inGroup('곰곰 우유식빵', g('milk'))).toBe(false);
    expect(inGroup('[로켓프레시] 풀무원 김밥단무지', g('meal'))).toBe(false);
    expect(inGroup('[로켓프레시] 종가 맛김치', g('meal'))).toBe(false);
    expect(inGroup('사과주스 1.5L', g('fruit'))).toBe(false);
    expect(inGroup('오뚜기 사과식초', g('fruit'))).toBe(false);
  });

  it('진짜 상품은 그대로 남긴다', () => {
    expect(inGroup('[로켓프레시] 돌 바나나', g('fruit'))).toBe(true);
    expect(inGroup('고산지 재배 당도선별 사과', g('fruit'))).toBe(true);
    expect(inGroup('곰곰 신선한 1A 우유', g('milk'))).toBe(true);
    expect(inGroup('곰곰 데일리 체다치즈 슬라이스', g('milk'))).toBe(true);
    expect(inGroup('곰곰 무항생제 신선한 대란', g('egg'))).toBe(true);
    expect(inGroup('[로켓프레시] 농협 무항생제 인증 신선 대란 1.56kg', g('egg'))).toBe(true);
    expect(inGroup('국내산 세척당근', g('veg'))).toBe(true);
    expect(inGroup('곰곰 2026년산 햅쌀 소중한 우리쌀 상등급', g('meal'))).toBe(true);
    expect(inGroup('지도표성경 재래식탁김', g('meal'))).toBe(true);
    expect(inGroup('제주삼다수 그린 무라벨', g('water'))).toBe(true);
  });

  it('한 상품이 여러 분류에 겹쳐 들어가지 않는다', () => {
    for (const name of ['[로켓프레시] 바나나맛우유', '곰곰 우유식빵', '[로켓프레시] 종가 맛김치', '고산지 재배 당도선별 사과']) {
      expect(GROCERY_GROUPS.filter((x) => inGroup(name, x)).length, name).toBeLessThanOrEqual(1);
    }
  });
});
