'use client';

import { combine } from '@qajet/engine/combine';
import { launchPolicy } from '@qajet/engine/economics';
import { predictAfterQuote } from '@qajet/engine/leadtime';
import { Wordmark } from '@qajet/ui/brand';
import { cn } from '@qajet/ui/lib/cn';
import { BarGrow, type BarSegment, CountUp, ScrollProgress } from '@qajet/ui/motion';
import { ArrowUpRight, Check, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import styles from './startupbattle.module.css';

/**
 * Шапка сжимается при прокрутке - те же 80px→60px, что в мобильных
 * приложениях, где заголовок экономит место при чтении, но не исчезает
 * совсем (навигация остаётся доступной). Порог 12px - не дёргается на
 * микроскроллах тачпада.
 */
export function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 12);
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`${styles.header} ${scrolled ? styles.headerScrolled : ''}`}>
      <ScrollProgress className={cn(styles.scrollProgress)} />
      <div className={styles.nav}>
        <Link href="/" className={styles.logo} aria-label="QAJET, главная">
          <Wordmark width={114} />
        </Link>
        <nav aria-label="Навигация по странице" className={styles.navLinks}>
          <a href="#process">Как работает</a>
          <a href="#learning">Алгоритм</a>
          <a href="#product">Демо</a>
          <a href="#progress">Пилот</a>
        </nav>
        <a href="#contact" className={styles.navCta}>
          Обсудить пилот <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </header>
  );
}

const money = (value: number) => `${new Intl.NumberFormat('ru-RU').format(value)} ₸`;
const wholeNumber = (value: number) => String(Math.round(value));

/**
 * CountUp принимает функцию `format` - её нельзя передать пропом из
 * серверного page.tsx в клиентский компонент (RSC-граница не
 * сериализует функции). Оборачиваем здесь, где определение функции
 * форматирования и её использование - в одном клиентском модуле.
 */
export function MoneyCountUp({ value }: { value: number }) {
  return <CountUp value={value} format={money} />;
}
export function IntCountUp({ value }: { value: number }) {
  return <CountUp value={value} format={wholeNumber} />;
}
const parts = [
  { index: 0, label: 'Товар', color: 'ink' },
  { index: 1, label: 'Нанесение и работы', color: 'muted' },
  { index: 2, label: 'Доставка', color: 'muted' },
  { index: 3, label: 'Наценка QAJET', color: 'purple' },
] as const satisfies readonly { index: number; label: string; color: BarSegment['color'] }[];
// Only the pitch simulation uses launch-1. Existing order terms stay unchanged.
const markupPct = launchPolicy.defaultBps / 100;
const forecast = predictAfterQuote({
  declaredLeadDays: 6,
  supplierHistory: Array.from({ length: 3 }, () => ({ declaredDays: 6, actualDays: 12 })),
  logisticsBufferDays: 1,
});
const variants = [
  {
    title: `План А · ${forecast.predictedDays} дней`,
    days: forecast.predictedDays,
    note: 'Полная стоимость ниже',
    costs: [800000, 220000, 77650, Math.round(((800000 + 220000) * markupPct) / 100)],
  },
  {
    title: 'План Б · 6 дней',
    days: 6,
    note: 'Больше расходов на работы и доставку',
    costs: [720000, 330000, 109000, Math.round(((720000 + 330000) * markupPct) / 100)],
  },
] as const;
const variantTotals = variants.map((variant) =>
  variant.costs.reduce<number>((sum, cost) => sum + cost, 0),
);
const maxVariantTotal = Math.max(...variantTotals);
const comparisonDifference = Math.abs((variantTotals[0] ?? 0) - (variantTotals[1] ?? 0));

// Синтетический заказ. Даты фиксированы, чтобы пример воспроизводился в любой день.
const quantity = 100;
const scenarios = [14, 7, 3].map((days) => {
  const { plans } = combine({
    today: '2026-12-01',
    deadlineDate: new Date(Date.UTC(2026, 11, 1 + days)).toISOString(),
    items: [{ id: 'kit', qty: quantity }],
    commissionRatePct: markupPct,
    citRatePct: 0,
    offers: variants.map(({ costs, days }, index) => ({
      id: String(index),
      supplierId: String(index),
      requestItemId: 'kit',
      unitPriceKzt: costs[0] / quantity,
      setupFeeKzt: costs[1],
      supplierDeliveryKzt: costs[2],
      predictedLeadDays: days,
      minQty: null,
      orderMultiple: null,
      bundleRule: null,
      capabilityConfirmed: true,
      hasOpenFieldFlags: false,
      validUntil: null,
      supplierTaxMode: 'general',
    })),
  });
  return { days, plan: plans.find((plan) => plan.kind === 'recommended') };
});

export function Comparison() {
  const [deadline, setDeadline] = useState(14);
  const plan = scenarios.find((item) => item.days === deadline)?.plan;
  const selected = plan?.lines[0]?.offerId;
  return (
    <div className={styles.comparison}>
      <div className={styles.comparisonTop}>
        <span>
          <span className="inline-block align-middle">
            <Wordmark width={59} />
          </span>{' '}
          / Сравнение вариантов
        </span>
        <span className={styles.demoBadge}>Демо</span>
      </div>
      <h2>Мерч для команды</h2>
      <p className={styles.comparisonBrief}>100 наборов · Алматы · Условные предложения</p>

      <fieldset className={styles.deadlines} aria-label="Сколько времени до события">
        {scenarios.map(({ days }) => (
          <button
            type="button"
            key={days}
            aria-pressed={deadline === days}
            onClick={() => setDeadline(days)}
          >
            {days} {days === 3 ? 'дня' : 'дней'}
          </button>
        ))}
      </fieldset>
      <div className={styles.result} role="status">
        {plan ? (
          <>
            <strong>
              {selected === '0' ? 'План А' : 'План Б'} · {money(plan.totalKzt)}
            </strong>
            <p>
              Срок по прогнозу — {plan.etaDays} дней. Поставщик А обещал 6 дней на производство, но
              по истории с доставкой нужно {forecast.predictedDays}.{' '}
              {selected === '0'
                ? 'Оба варианта успевают. С учётом нанесения и доставки первый дешевле.'
                : 'План А опоздает. У второго варианта остаётся один день в запасе.'}
            </p>
          </>
        ) : (
          <>
            <strong>Нет подходящего плана</strong>
            <p>
              Самый быстрый вариант займёт 6 дней. Координатору нужно найти другого поставщика или
              согласовать новую дату.
            </p>
          </>
        )}
      </div>
      <div className={styles.variants}>
        {variants.map((variant, index) => (
          <div key={variant.title} className={styles.variant}>
            <div className={styles.variantHeading}>
              <span>
                {String(index) === selected && <Check size={14} aria-hidden="true" />}
                {variant.title}
              </span>
              <strong>{money(variant.costs.reduce<number>((a, b) => a + b, 0))}</strong>
            </div>
            <BarGrow
              index={index}
              heightClassName="h-7"
              segments={parts.map((part) => ({
                key: String(part.index),
                label: part.label,
                color: part.color,
                amountLabel: money(variant.costs[part.index]),
                fraction: variant.costs[part.index] / maxVariantTotal,
              }))}
            />
            <p>{variant.note}</p>
          </div>
        ))}
      </div>
      <div className={styles.comparisonTakeaway}>
        <span>Разница в полной стоимости</span>
        <strong>{money(comparisonDifference)}</strong>
      </div>
      <details className={styles.breakdown}>
        <summary>
          Из чего складывается цена <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <div className={styles.breakdownScroll}>
          <table>
            <caption className={styles.srOnly}>
              Декомпозиция стоимости демонстрационных вариантов
            </caption>
            <thead>
              <tr>
                <th scope="col">Статья</th>
                <th scope="col">План А</th>
                <th scope="col">План Б</th>
              </tr>
            </thead>
            <tbody>
              {parts.map((part) => (
                <tr key={part.label}>
                  <th scope="row">{part.label}</th>
                  <td>{money(variants[0].costs[part.index])}</td>
                  <td>{money(variants[1].costs[part.index])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <p className={styles.comparisonDisclaimer}>
        В обоих вариантах наценка {markupPct}% на товар и работы. Доставка отдельно.
      </p>
    </div>
  );
}
