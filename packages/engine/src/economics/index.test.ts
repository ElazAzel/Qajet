import { expect, it } from 'vitest';
import { forecast, launchPolicy, price } from './index';

it.each([
  [100000, 2500, 3, 140000, 20500],
  [500000, 2500, 5, 625000, 87500],
  [1000000, 1500, 2, 1150000, 123000],
  [500000, 3000, 12, 650000, 70500],
] as const)('prices the launch example %i', (cost, bps, hours, revenue, contribution) => {
  expect(price(launchPolicy, { lines: [{ cost, bps }], minutes: hours * 60 })).toMatchObject({
    revenue,
    contribution,
    review: false,
  });
});
it('rounds lines, charges coordination once and excludes pass-through delivery and own services', () => {
  const quote = price(launchPolicy, {
    lines: [{ cost: 102 }, { cost: 102 }],
    minutes: 0,
    delivery: 5000,
    services: [{ revenue: 3000, cost: 1000 }],
  });
  expect(quote).toMatchObject({
    markup: 52,
    coordination: 39948,
    revenue: 48204,
    contribution: 41997,
  });
  expect(price(launchPolicy, { lines: [{ cost: 500000 }], minutes: 1000 }).review).toBe(true);
  expect(price(launchPolicy, { lines: [{ cost: 500000 }], minutes: null }).contribution).toBeNull();
});
it('rejects unsafe amounts and invalid rates', () => {
  for (const cost of [NaN, Infinity, -1, 0.5, Number.MAX_SAFE_INTEGER])
    expect(() => price(launchPolicy, { lines: [{ cost }], minutes: 0 })).toThrow();
  for (const bps of [1499, 3501, NaN])
    expect(() => price(launchPolicy, { lines: [{ cost: 50, bps }], minutes: 0 })).toThrow();
});
it('keeps the worst weekly deficit even when later receipts cover it', () => {
  const weeks = Array.from({ length: 13 }, (_, i) => ({
    incoming: i === 2 ? 500000 : 0,
    obligations: i === 1 ? 300000 : 0,
    taxRefunds: 0,
  }));
  expect(forecast(500000, 200000, weeks, 3, 87500)).toMatchObject({
    gap: 300000,
    target: 1800000,
    blocked: true,
    breakEven: 6,
  });
  expect(forecast(500000, 300000, weeks, 6, 0)).toMatchObject({ blocked: false, breakEven: null });
  expect(() => forecast(500000, 0, [], 3, 1)).toThrow();
});
