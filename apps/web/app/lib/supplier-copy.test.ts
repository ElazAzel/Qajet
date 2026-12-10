import { describe, expect, it } from 'vitest';
import { etaLine, respondUrgency, supplierSummary } from './supplier-copy';

describe('supplierSummary', () => {
  it('склоняет обе части', () => {
    expect(supplierSummary(5, 1)).toBe('5 новых запросов и 1 заказ в работе.');
    expect(supplierSummary(1, 3)).toBe('1 новый запрос и 3 заказа в работе.');
    expect(supplierSummary(2, 11)).toBe('2 новых запроса и 11 заказов в работе.');
  });

  it('пустое состояние говорит, что ничего не нужно', () => {
    expect(supplierSummary(0, 0)).toBe('Новых запросов и заказов в работе нет.');
  });
});

describe('respondUrgency', () => {
  const now = new Date('2026-12-10T12:00:00Z');
  it('за 48 часов и меньше — срочно', () => {
    expect(respondUrgency('2026-12-12T12:00:00Z', now)).toBe('soon');
    expect(respondUrgency('2026-12-11T00:00:00Z', now)).toBe('soon');
  });
  it('прошедший срок — просрочен', () => {
    expect(respondUrgency('2026-12-10T11:59:00Z', now)).toBe('overdue');
  });
  it('больше 48 часов — спокойно', () => {
    expect(respondUrgency('2026-12-16T12:00:00Z', now)).toBe('calm');
  });
  it('без срока или с мусором — спокойно', () => {
    expect(respondUrgency(null, now)).toBe('calm');
    expect(respondUrgency('не дата', now)).toBe('calm');
  });
});

describe('etaLine', () => {
  it('пишет срок словами, а не «ETA 2026-11-20»', () => {
    expect(etaLine('2026-11-20')).toBe('Срок 20 ноября');
  });
  it('без даты говорит, что срок ещё не назначен, а не «ETA —»', () => {
    expect(etaLine(null)).toBe('Срок ещё не назначен');
  });
});
