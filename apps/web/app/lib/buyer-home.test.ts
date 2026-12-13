import { describe, expect, it } from 'vitest';
import { summaryLine } from './buyer-home';

describe('summaryLine', () => {
  it('склоняет число решений', () => {
    expect(summaryLine(1, 9)).toBe('1 закупка ждёт вашего решения.');
    expect(summaryLine(3, 9)).toBe('3 закупки ждут вашего решения.');
    expect(summaryLine(5, 9)).toBe('5 закупок ждут вашего решения.');
    expect(summaryLine(21, 30)).toBe('21 закупка ждёт вашего решения.');
  });

  it('говорит прямо, когда от покупателя ничего не нужно', () => {
    expect(summaryLine(0, 2)).toBe('2 закупки в работе у QAJET — от вас сейчас ничего не нужно.');
  });

  it('пустой список зовёт описать задачу', () => {
    expect(summaryLine(0, 0)).toMatch(/Опишите задачу/);
  });
});
