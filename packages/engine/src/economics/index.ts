// Simulation only. No implicit conversion of an approved plan to a new tariff.
export const launchPolicy = Object.freeze({
  version: 'launch-1',
  minBps: 1500,
  defaultBps: 2500,
  maxBps: 3500,
  minimum: 40000,
  hourly: 6000,
  lossBps: 150,
  targetBps: 1000,
});
export type Policy = {
  readonly [K in keyof typeof launchPolicy]: K extends 'version' ? string : number;
};
function integer(n: number) {
  if (!Number.isSafeInteger(n)) throw new RangeError('Сумма вне диапазона');
  return n;
}
function amount(n: number) {
  if (integer(n) < 0) throw new RangeError('Отрицательное значение');
  return n;
}
function portion(n: number, bps: number, divisor = 10000) {
  return integer(
    Number((BigInt(amount(n)) * BigInt(amount(bps)) + BigInt(divisor / 2)) / BigInt(divisor)),
  );
}
export interface Scenario {
  lines: readonly { cost: number; bps?: number }[];
  minutes: number | null;
  delivery?: number;
  services?: readonly { revenue: number; cost: number }[];
}
export function price(policy: Policy, input: Scenario) {
  if (
    !input.lines.length ||
    !policy.version.trim() ||
    amount(policy.minBps) > amount(policy.defaultBps) ||
    policy.defaultBps > amount(policy.maxBps) ||
    amount(policy.lossBps) > 10000 ||
    amount(policy.targetBps) > 10000
  )
    throw new RangeError('Проверьте политику цены и состав');
  let purchase = 0,
    markup = 0;
  const lines = input.lines.map(({ cost, bps = policy.defaultBps }) => {
    if (amount(bps) < policy.minBps || bps > policy.maxBps || amount(cost) === 0)
      throw new RangeError('Проверьте ставку и закупочную цену');
    const fee = portion(cost, bps);
    purchase = amount(purchase + cost);
    markup = amount(markup + fee);
    return { cost, bps, fee };
  });
  const coordination = Math.max(0, amount(policy.minimum) - markup);
  const delivery = amount(input.delivery ?? 0);
  let revenue = amount(purchase + markup + coordination + delivery);
  let costs = amount(purchase + delivery);
  for (const service of input.services ?? []) {
    revenue = amount(revenue + amount(service.revenue));
    costs = amount(costs + amount(service.cost));
  }
  const reserve = portion(purchase, policy.lossBps);
  const labor = input.minutes === null ? null : portion(policy.hourly, input.minutes, 60);
  const contribution = labor === null ? null : integer(revenue - amount(costs + labor + reserve));
  return {
    version: policy.version,
    lines,
    purchase,
    markup,
    coordination,
    delivery,
    revenue,
    labor,
    reserve,
    contribution,
    markupPct: (100 * markup) / purchase,
    grossMarginPct: (100 * (revenue - costs)) / revenue,
    contributionPct: contribution === null ? null : (100 * contribution) / revenue,
    review:
      contribution === null ||
      BigInt(contribution) * 10000n < BigInt(revenue) * BigInt(policy.targetBps),
  };
}
export type Week = { incoming: number; obligations: number; taxRefunds: number };
export function forecast(
  fixed: number,
  opening: number,
  weeks: readonly Week[],
  months: 3 | 6,
  contribution: number | null,
) {
  if (weeks.length !== 13 || ![3, 6].includes(months))
    throw new RangeError('Нужен прогноз на 13 недель');
  amount(opening);
  let net = 0,
    gap = 0;
  const balances = weeks.map((w) => {
    net = integer(integer(net + amount(w.incoming)) - amount(w.obligations + w.taxRefunds));
    amount(w.obligations);
    amount(w.taxRefunds);
    gap = Math.max(gap, -net);
    return integer(opening + net);
  });
  const target = amount(amount(fixed) * months + gap);
  return {
    balances,
    gap,
    target,
    shortfall: Math.max(0, target - opening),
    blocked: opening < gap,
    breakEven:
      contribution !== null && integer(contribution) > 0 ? Math.ceil(fixed / contribution) : null,
  };
}
