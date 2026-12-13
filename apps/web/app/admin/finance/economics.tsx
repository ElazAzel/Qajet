'use client';
import { forecast, launchPolicy, price, type Week } from '@qajet/engine/economics';
import { formatKzt } from '@qajet/ui/primitives';
import { useState } from 'react';

const fields = {
  cost: ['Закупка, ₸', 500000],
  pct: ['Наценка, %', launchPolicy.defaultBps / 100],
  minutes: ['Работа, мин', 300],
  delivery: ['Доставка, ₸', 0],
  services: ['Цена услуг, ₸', 0],
  expense: ['Себестоимость услуг, ₸', 0],
  fixed: ['Постоянные расходы в месяц, ₸', 500000],
  opening: ['Денег на начало, ₸', 300000],
} as const;
const flows: Record<keyof Week, string> = {
  incoming: 'Поступления',
  obligations: 'Все выплаты без налогов и возвратов',
  taxRefunds: 'Налоги и возвраты',
};
const keys = Object.keys(fields) as (keyof typeof fields)[];
const columns = Object.keys(flows) as (keyof Week)[];
const initial = Object.fromEntries(keys.map((k) => [k, fields[k][1]])) as Record<
  keyof typeof fields,
  number
>;
const inputClass =
  'mt-1 w-full min-w-0 rounded-lg border border-line bg-transparent px-2 py-2 text-ink tabular-nums';
function calculate(values: typeof initial, weeks: Week[], months: 3 | 6) {
  try {
    const { cost, pct, minutes, delivery, services, expense, fixed, opening } = values;
    const order = price(launchPolicy, {
      lines: [{ cost, bps: pct * 100 }],
      minutes,
      delivery,
      services: [{ revenue: services, cost: expense }],
    });
    return { order, cash: forecast(fixed, opening, weeks, months, order.contribution) };
  } catch {
    return null;
  }
}
export function Economics() {
  const [values, setValues] = useState(initial);
  const [months, setMonths] = useState<3 | 6>(3);
  const [weeks, setWeeks] = useState<Week[]>(() =>
    Array.from({ length: 13 }, (_, i) => ({
      incoming: 0,
      obligations: i === 0 ? 300000 : 0,
      taxRefunds: 0,
    })),
  );
  const result = calculate(values, weeks, months);
  const order = result?.order;
  const cash = result?.cash;
  return (
    <details className="rounded-2xl border border-line p-4 text-sm">
      <summary className="cursor-pointer text-base font-bold">
        Экономика заказа и прогноз на 13 недель
      </summary>
      <p className="my-3 text-muted">
        Учебный расчёт {launchPolicy.version}. Изменения действуют до перезагрузки страницы. Заказы,
        счета и тарифы остаются без изменений.
      </p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {keys.map((k) => (
          <label key={k}>
            {fields[k][0]}
            <input
              className={inputClass}
              type="number"
              min={k === 'pct' ? 15 : k === 'cost' ? 1 : 0}
              max={k === 'pct' ? 35 : undefined}
              step={k === 'pct' ? 0.5 : 1}
              required
              value={Number.isNaN(values[k]) ? '' : values[k]}
              onChange={(e) => setValues({ ...values, [k]: e.target.valueAsNumber })}
            />
          </label>
        ))}
      </div>
      <div aria-live="polite" className="my-4">
        {order && cash ? (
          <>
            <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {Object.entries({
                Наценка: formatKzt(order.markup),
                'Координация к согласованию': formatKzt(order.coordination),
                Выручка: formatKzt(order.revenue),
                'Валовая маржа': `${order.grossMarginPct.toFixed(1)}%`,
                Труд: formatKzt(order.labor ?? 0),
                'Резерв потерь': formatKzt(order.reserve),
                Вклад:
                  formatKzt(order.contribution ?? 0) +
                  ' (' +
                  order.contributionPct?.toFixed(1) +
                  '%)',
                'Заказов до безубыточности': cash.breakEven ?? 'Не покрывают расходы',
              }).map(([key, v]) => (
                <div key={key}>
                  <dt className="text-muted">{key}</dt>
                  <dd className="font-bold">{v}</dd>
                </div>
              ))}
            </dl>
            {order.review && (
              <p className="mt-3 text-danger">
                Вклад ниже {launchPolicy.targetBps / 100}%. Требуется решение администратора.
              </p>
            )}
          </>
        ) : (
          <p className="text-danger">
            Заполните все поля. Укажите целые суммы и минуты, закупку больше нуля и наценку от 15 до
            35%.
          </p>
        )}
      </div>
      <p className="text-muted">
        Минимальный доход {formatKzt(launchPolicy.minimum)}. Час работы{' '}
        {formatKzt(launchPolicy.hourly)}. Резерв потерь {launchPolicy.lossBps / 100}% закупки.
        Доставка проходит по себестоимости. Вклад рассчитан до постоянных расходов и налогов.
      </p>
      <h3 className="mt-5 font-bold">Движение денег в тенге</h3>
      <p className="my-2 text-muted">
        Внесите все поступления и выплаты по неделям, включая постоянные расходы по датам платежей.
        Обороты заказа автоматически сюда не попадают.
      </p>
      <label>
        Запас на{' '}
        <select
          className="p-2"
          value={months}
          onChange={(e) => setMonths(e.target.value === '6' ? 6 : 3)}
        >
          <option value="3">3 месяца</option>
          <option value="6">6 месяцев</option>
        </select>
      </label>
      {cash && (
        <div aria-live="polite">
          <p>
            Кассовый разрыв {formatKzt(cash.gap)} · Цель резерва {formatKzt(cash.target)} · Не
            хватает до цели {formatKzt(cash.shortfall)}
          </p>
          {cash.blocked && (
            <p className="text-danger">
              С недели {cash.balances.findIndex((b) => b < 0) + 1} не хватает денег. Приостановите
              новые обязательства.
            </p>
          )}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[580px] text-left">
          <thead>
            <tr>
              <th>Неделя</th>
              {columns.map((k) => (
                <th key={k}>{flows[k]}</th>
              ))}
              <th>Остаток</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, i) => {
              const number = i + 1;
              return (
                <tr key={number}>
                  <th scope="row">{number}</th>
                  {columns.map((k) => (
                    <td key={k}>
                      <input
                        type="number"
                        required
                        min={0}
                        aria-label={`${flows[k]} за неделю ${number}`}
                        className={inputClass}
                        value={Number.isNaN(week[k]) ? '' : week[k]}
                        onChange={(e) =>
                          setWeeks(
                            weeks.map((w, j) =>
                              j === i ? { ...w, [k]: e.target.valueAsNumber } : w,
                            ),
                          )
                        }
                      />
                    </td>
                  ))}
                  <td className="whitespace-nowrap pl-2">
                    {cash ? formatKzt(cash.balances[i] ?? 0) : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </details>
  );
}
