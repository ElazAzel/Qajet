'use client';

import { COMMISSION_DEFAULT_PCT } from '@qajet/engine/commission';
import { Wordmark } from '@qajet/ui/brand';

import { cn } from '@qajet/ui/lib/cn';
import { BarGrow, type BarSegment, CountUp, ScrollProgress } from '@qajet/ui/motion';
import { ArrowUpRight, Check, ChevronDown } from 'lucide-react';
import Image from 'next/image';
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
          <a href="#how-it-works">Как работает</a>
          <a href="#product">Наборы</a>
          <a href="#progress">Наш прогресс</a>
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
  { index: 3, label: 'Комиссия QAJET', color: 'purple' },
] as const satisfies readonly { index: number; label: string; color: BarSegment['color'] }[];
// Иллюстративные значения: комиссия всегда считается от товаров и работ,
// без доставки - тот же принцип, что и в production-калькуляторе.
const variants = [
  {
    title: 'Сбалансированный',
    note: 'Полная стоимость ниже',
    costs: [800000, 220000, 77650, Math.round(((800000 + 220000) * COMMISSION_DEFAULT_PCT) / 100)],
  },
  {
    title: 'Дешевле только товар',
    note: 'Больше расходов на работы и доставку',
    costs: [720000, 330000, 109000, Math.round(((720000 + 330000) * COMMISSION_DEFAULT_PCT) / 100)],
  },
] as const;
const variantTotals = variants.map((variant) =>
  variant.costs.reduce<number>((sum, cost) => sum + cost, 0),
);
const maxVariantTotal = Math.max(...variantTotals);
const comparisonDifference = Math.abs((variantTotals[0] ?? 0) - (variantTotals[1] ?? 0));

export function Comparison() {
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
      <p className={styles.comparisonBrief}>100 наборов · Алматы · Одна задача</p>
      <div className={styles.variants}>
        {variants.map((variant, index) => (
          <div key={variant.title} className={styles.variant}>
            <div className={styles.variantHeading}>
              <span>
                {index === 0 && <Check size={14} aria-hidden="true" />}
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
                <th scope="col">Вариант 1</th>
                <th scope="col">Вариант 2</th>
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
      <p className={styles.comparisonDisclaimer}>Иллюстрация принципа сравнения. Цены условные.</p>
    </div>
  );
}

const kits = [
  {
    id: 'welcome',
    title: 'Сотрудникам',
    caption: 'Первый день в команде',
    items: ['Футболка', 'Бутылка для воды', 'Блокнот', 'Подарочная коробка'],
    description:
      'Подберём размеры футболок и соберём для каждого новичка коробку с символикой компании.',
  },
  {
    id: 'event',
    title: 'На событие',
    caption: 'Набор участника',
    items: ['Футболка', 'Бейсболка', 'Рюкзак на шнурках'],
    description: 'Разложим наборы по размерам, чтобы их было удобно выдавать на регистрации.',
  },
  {
    id: 'team-gifts',
    title: 'В подарок',
    caption: 'Подарок партнёрам',
    items: ['Кружка', 'Свеча', 'Коробка с лентой'],
    description:
      'Подберём цвета под фирменный стиль. По желанию добавим открытку с личным поздравлением.',
  },
];
export function KitSelector({ whatsapp }: { whatsapp: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className={styles.tour}>
      <div className={styles.tabs} role="tablist" aria-label="Варианты наборов">
        {kits.map((item, index) => (
          <button
            type="button"
            role="tab"
            key={item.id}
            id={`tab-${item.id}`}
            aria-selected={active === index}
            aria-controls={`panel-${item.id}`}
            tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={(event) => {
              let next = index;
              if (event.key === 'ArrowRight') next = (index + 1) % kits.length;
              else if (event.key === 'ArrowLeft') next = (index + kits.length - 1) % kits.length;
              else if (event.key === 'Home') next = 0;
              else if (event.key === 'End') next = kits.length - 1;
              else return;
              event.preventDefault();
              setActive(next);
              const nextKit = kits[next];
              if (nextKit) document.getElementById(`tab-${nextKit.id}`)?.focus();
            }}
          >
            {item.title}
          </button>
        ))}
      </div>
      {kits.map((item, index) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`panel-${item.id}`}
          aria-labelledby={`tab-${item.id}`}
          hidden={active !== index}
        >
          {active === index && (
            <div className={styles.kitPanel}>
              <Image
                src={`/visual/2/${item.id}-1280.webp`}
                width={640}
                height={640}
                sizes="(max-width:760px) 80vw, 440px"
                alt={item.items.join(', ')}
              />
              <div>
                <h3>{item.caption}</h3>
                <p>{item.description}</p>
                <ul>
                  {item.items.map((part) => (
                    <li key={part}>
                      <Check size={16} aria-hidden="true" />
                      {part}
                    </li>
                  ))}
                </ul>
                <a
                  className={styles.button}
                  href={
                    whatsapp +
                    '?text=' +
                    encodeURIComponent(
                      'Здравствуйте! Интересует набор «' +
                        item.title +
                        '» (' +
                        item.items.join(', ') +
                        '). Поможете рассчитать стоимость?',
                    )
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  Запросить расчёт <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
