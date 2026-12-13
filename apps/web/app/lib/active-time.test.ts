import { describe, expect, it } from 'vitest';
import { activeMilliseconds } from './active-time';

describe('active time', () => {
  it('excludes hidden tabs and time after idle boundary', () => {
    expect(activeMilliseconds(0, 15_000, 0, false)).toBe(0);
    expect(activeMilliseconds(45_000, 90_000, 0, true)).toBe(15_000);
    expect(activeMilliseconds(90_000, 120_000, 0, true)).toBe(0);
  });
  it('counts resumed activity without recovering idle time', () => {
    expect(activeMilliseconds(120_000, 130_000, 120_000, true)).toBe(10_000);
    expect(activeMilliseconds(20_000, 10_000, 0, true)).toBe(0);
  });
});
