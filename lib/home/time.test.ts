import { describe, expect, it } from 'vitest';
import { isGoldboxFresh, nextGoldboxChange } from './time';

const kst = (iso: string) => Date.parse(iso + '+09:00');

describe('골드박스 시각', () => {
  it('다음 교체 시각은 정각이면 다음 날', () => {
    expect(nextGoldboxChange(kst('2026-11-21T07:30:00'))).toBe(kst('2026-11-22T07:30:00'));
    expect(nextGoldboxChange(kst('2026-11-21T07:29:59'))).toBe(kst('2026-11-21T07:30:00'));
  });
  it('오늘 07:30 이후에 받은 특가만 오늘 것으로 본다', () => {
    const now = kst('2026-11-21T10:00:00');
    expect(isGoldboxFresh(kst('2026-11-21T07:45:00'), now)).toBe(true);
    expect(isGoldboxFresh(kst('2026-11-21T07:00:00'), now)).toBe(false);
    expect(isGoldboxFresh(kst('2026-11-19T20:13:00'), now)).toBe(false);
    expect(isGoldboxFresh(undefined, now)).toBe(false);
  });
  it('새벽에는 어제 07:30 이후 받은 것이 오늘 특가', () => {
    expect(isGoldboxFresh(kst('2026-11-20T09:00:00'), kst('2026-11-21T03:00:00'))).toBe(true);
  });
});
