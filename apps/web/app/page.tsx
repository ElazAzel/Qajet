import { BarGrow } from '@qajet/ui/motion';
import { ArrowRight, ArrowUpRight, CirclePlay, Eye, FileCheck2, Repeat2 } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { DemoVideo } from './_landing/demo-video';
import { PublicHeader } from './_landing/header';
import { Kit } from './_landing/kit';
import { RoleVideos } from './_landing/role-videos';
import styles from './_landing/showcase.module.css';
import { CONTACTS } from './lib/contacts';
import { LANDING_EXAMPLE_PHRASE } from './lib/landing-example';
import { PROGRAMS } from './lib/program-brief';

const heroVariants = [
  {
    label: 'Рекомендованный',
    total: '1 180 000 ₸',
    segments: [
      {
        key: 'work',
        label: 'Исполнение',
        fraction: 0.94,
        color: 'purple' as const,
        amountLabel: '1 112 000 ₸',
      },
      {
        key: 'delivery',
        label: 'Доставка',
        fraction: 0.06,
        color: 'muted' as const,
        amountLabel: '68 000 ₸',
      },
    ],
  },
  {
    label: 'С запасом по сроку',
    total: '1 240 000 ₸',
    segments: [
      {
        key: 'work',
        label: 'Исполнение',
        fraction: 0.9,
        color: 'ink' as const,
        amountLabel: '1 116 000 ₸',
      },
      {
        key: 'delivery',
        label: 'Доставка',
        fraction: 0.1,
        color: 'muted' as const,
        amountLabel: '124 000 ₸',
      },
    ],
  },
];
const STEPS: {
  title: string;
  text: string;
  visual: ReactNode;
}[] = [
  {
    title: 'Опишите задачу одной фразой',
    text: 'Что, сколько, к какому сроку и в каком бюджете. Форма сама разберёт текст на позицию, количество, срок и бюджет — вы только проверяете.',
    visual: (
      <img
        src="/landing/step-describe.webp"
        width={940}
        height={728}
        loading="lazy"
        decoding="async"
        alt="Экран заявки: в поле «Что нужно закупить?» фраза про 150 welcome-наборов, ниже — что система поняла: позиция, количество, срок и бюджет"
        className="h-auto w-full rounded-card border border-rule bg-surface shadow-xl shadow-ink/5"
      />
    ),
  },
  {
    title: 'Мы собираем предложения',
    text: 'Рассылаем запрос проверенным поставщикам, уточняем условия и отсеиваем тех, кто не успеет или не подойдёт. Вы видите, чей сейчас ход и к какой дате ждать.',
    visual: (
      <img
        src="/landing/step-status.webp"
        width={1408}
        height={586}
        loading="lazy"
        decoding="async"
        alt="Экран заказа: статус «Подбираем исполнителей», сейчас ход за QAJET, ожидаемая дата"
        className="h-auto w-full rounded-card border border-rule bg-surface shadow-xl shadow-ink/5"
      />
    ),
  },
  {
    title: 'Вы выбираете вариант',
    text: 'Рекомендуемый, дешевле или с запасом по сроку. Видно, из чего складывается цена: вариант, дешёвый по предложению поставщика, бывает дороже в итоге — из-за налогов. Мы это считаем.',
    visual: (
      <div className="rounded-card border border-rule bg-surface p-5 shadow-xl shadow-ink/5 sm:p-6">
        <div className="space-y-6">
          {heroVariants.map((variant, i) => (
            <div key={variant.label}>
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <span className="text-fine text-muted">{variant.label}</span>
                <span className="numeric text-sm font-semibold">{variant.total}</span>
              </div>
              <BarGrow index={i} segments={variant.segments} />
            </div>
          ))}
        </div>
        <p className="mt-4 text-micro text-muted">
          Демонстрационный расчёт. Вознаграждение от поставщика в обоих вариантах 0 ₸.
        </p>
      </div>
    ),
  },
  {
    title: 'Получаете заказ и документы',
    text: 'Мы ведём производство и доставку. Вы принимаете заказ, разница с предоплатой возвращается или доплачивается, закрывающие документы — в одном месте.',
    visual: (
      <img
        src="/landing/step-documents.webp"
        width={1408}
        height={586}
        loading="lazy"
        decoding="async"
        alt="Закрытый заказ: итоговая стоимость, возврат разницы покупателю и «Документы заказа» — счёт и акт"
        className="h-auto w-full rounded-card border border-rule bg-surface shadow-xl shadow-ink/5"
      />
    ),
  },
];

/** Только то, что продукт действительно делает, — без обещаний на вырост. */
const REASONS = [
  {
    icon: <FileCheck2 size={20} aria-hidden="true" />,
    title: 'Один договор и один счёт',
    text: 'Вместо пяти поставщиков у вас один подрядчик. Расчёты с исполнителями — наша забота.',
  },
  {
    icon: <Eye size={20} aria-hidden="true" />,
    title: 'Видно, почему дешевле',
    text: 'Сравниваем не прайсы, а итог: сроки, минимальные партии, доставку и налоговые последствия выбора поставщика.',
  },
  {
    icon: <Repeat2 size={20} aria-hidden="true" />,
    title: 'Повторить — без повторного описания',
    text: 'Прошлая закупка сохраняется. Следующий такой же заказ не нужно объяснять заново.',
  },
];

function PrimaryCta({ className = '' }: { className?: string }) {
  return (
    <Link
      href="/collections"
      className={`${styles.press} inline-flex min-h-13 items-center justify-center gap-4 rounded-full bg-purple px-6 py-3 text-base font-semibold text-white hover:bg-ink ${className}`}
    >
      Собрать закупку <ArrowRight className={styles.arrow} size={20} aria-hidden="true" />
    </Link>
  );
}
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface text-ink [&>main]:px-2 sm:[&>main]:px-5">
      <PublicHeader />
      <main>
        <section
          className={`${styles.hero} relative mx-auto grid max-w-[1440px] items-center rounded-[28px] px-6 pt-9 sm:rounded-[40px] sm:px-10 md:grid-cols-[1.1fr_1fr] md:py-8 lg:px-14`}
        >
          <div className={styles.intro}>
            <h1 className="max-w-2xl text-[clamp(2.4rem,5vw,5rem)] leading-[1.02] font-semibold tracking-[-0.055em]">
              Мерч и наборы
              <br />
              для вашей команды
            </h1>
            <p className="mt-5 max-w-[510px] text-base leading-snug text-ink/75 sm:text-xl">
              Соберите набор для новичков, гостей события или всей команды. Мы подберём поставщиков,
              согласуем макет и доставим заказ.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
              <PrimaryCta />
              <a
                className="inline-flex min-h-11 items-center gap-2 text-sm font-medium hover:text-purple"
                href="#demo"
              >
                <CirclePlay size={21} aria-hidden="true" />
                Смотреть демо
              </a>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[600px]">
            <Kit program="welcome" />
          </div>
        </section>
        <section
          id="collections"
          aria-labelledby="collections-heading"
          className="mx-auto max-w-[1380px] scroll-mt-28 px-5 pt-12 sm:px-10 sm:pt-18"
        >
          <h2
            id="collections-heading"
            className={`${styles.sectionTitle} text-3xl font-semibold tracking-tight sm:text-[42px]`}
          >
            Для кого собираем?
          </h2>
          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            {PROGRAMS.map((program) => (
              <Link
                key={program.id}
                href={`/collections?program=${program.id}`}
                className={`${styles.card} p-5 sm:p-6`}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-xl font-semibold tracking-tight lg:text-2xl">
                    {program.occasion}
                  </h3>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white">
                    <ArrowUpRight className={styles.arrow} aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted">
                  {program.qtyMin}–{program.qtyMax} получателей
                </p>
                <div className="mx-auto mt-auto w-3/4 max-w-[270px] pt-1">
                  <Kit program={program.id} />
                </div>
                <p className="mt-2 text-sm leading-normal text-ink/75">{program.description}</p>
              </Link>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted">
            Примеры для планирования. Состав, стоимость и сроки уточним до согласования.
          </p>
        </section>
        <section
          id="demo"
          className="mx-auto mt-16 grid max-w-[1300px] scroll-mt-28 items-center gap-6 rounded-[30px] bg-ink p-6 text-white sm:p-10 lg:grid-cols-[2fr_3fr]"
        >
          <div>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              От заявки до приёмки
            </h2>
            <p className="mt-4 max-w-md text-white/75">
              Посмотрите, как покупатель выбирает вариант закупки, отслеживает доставку и получает
              документы.
            </p>
          </div>
          <DemoVideo />
        </section>
        {/* Пример заявки */}
        <section
          className="mx-auto max-w-6xl px-5 pt-16 sm:px-8 sm:pt-20"
          aria-labelledby="phrase-heading"
        >
          <h2
            id="phrase-heading"
            className="text-micro font-semibold tracking-[0.14em] text-purple uppercase"
          >
            Вы пишете одной фразой
          </h2>
          <p className="mt-4 max-w-3xl text-2xl leading-snug font-bold text-balance text-ink sm:text-3xl">
            «{LANDING_EXAMPLE_PHRASE}»
          </p>
          <p className="mt-3 max-w-2xl text-sm text-muted">
            И всё. Остальное — поставщиков, сравнение, оплату, доставку и документы — ведёт QAJET.
          </p>
        </section>

        <section
          id="how"
          className="mx-auto max-w-6xl scroll-mt-28 px-5 pt-16 sm:px-8 sm:pt-24"
          aria-labelledby="how-heading"
        >
          <h2
            id="how-heading"
            className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"
          >
            Как это работает
          </h2>
          <ol aria-label="Как это работает" className="mt-10 flex flex-col gap-14 sm:gap-20">
            {STEPS.map((step, index) => (
              <li key={step.title} className="grid items-center gap-6 lg:grid-cols-2 lg:gap-14">
                <div className={index % 2 === 1 ? 'lg:order-2' : undefined}>
                  <span className="numeric flex h-9 w-9 items-center justify-center rounded-full bg-ink text-sm font-bold text-lime">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 text-xl font-bold text-ink sm:text-2xl">{step.title}</h3>
                  <p className="mt-2 max-w-md text-sm text-muted sm:text-base">{step.text}</p>
                </div>
                <div className={index % 2 === 1 ? 'lg:order-1' : undefined}>{step.visual}</div>
              </li>
            ))}
          </ol>
        </section>

        <section
          id="roles"
          className="mx-auto max-w-6xl scroll-mt-28 px-5 pt-20 sm:px-8 sm:pt-28"
          aria-labelledby="roles-heading"
        >
          <h2
            id="roles-heading"
            className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"
          >
            Как это выглядит у каждой роли
          </h2>
          <p className="mt-4 max-w-2xl text-base text-muted">
            Один заказ, три стороны. Записано в рабочем интерфейсе QAJET на демо-данных.
          </p>
          <RoleVideos />
        </section>

        <section
          id="why"
          className="mx-auto max-w-6xl scroll-mt-28 px-5 pt-20 sm:px-8 sm:pt-28"
          aria-labelledby="why-heading"
        >
          <h2
            id="why-heading"
            className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"
          >
            Почему это проще, чем самим
          </h2>
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {REASONS.map((reason) => (
              <li key={reason.title} className="rounded-card border border-rule bg-surface p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-control bg-purple-10 text-purple">
                  {reason.icon}
                </span>
                <p className="mt-4 text-base font-bold text-ink">{reason.title}</p>
                <p className="mt-1.5 text-sm text-muted">{reason.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="who"
          className="mx-auto max-w-6xl scroll-mt-28 px-5 pt-20 sm:px-8 sm:pt-28"
          aria-labelledby="who-heading"
        >
          <h2
            id="who-heading"
            className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"
          >
            Для кого
          </h2>
          <p className="mt-4 max-w-2xl text-base text-muted">
            Для HR, маркетинга и офис-менеджеров — для тех, у кого закупки не основная работа и нет
            своего закупщика. Сейчас работаем в Алматы.
          </p>
        </section>

        {/* Финальный призыв — тот же, что наверху: одна кнопка на всю страницу. */}
        <section
          className="mx-auto max-w-6xl px-5 pt-20 pb-16 sm:px-8 sm:pt-28 sm:pb-24"
          aria-labelledby="cta-heading"
        >
          <div className="relative overflow-hidden rounded-hero bg-ink px-6 py-12 text-white sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-40 -left-24 h-[420px] w-[420px] rounded-full bg-purple/30 blur-[110px]"
            />
            <h2
              id="cta-heading"
              className="relative max-w-2xl text-3xl font-extrabold tracking-tight text-balance sm:text-4xl"
            >
              Опишите задачу — мы вернёмся с вариантами.
            </h2>
            <p className="relative mt-3 max-w-xl text-white/75">
              Сервис готовится к первым пилотным закупкам. Если вам подходит — напишите, и мы
              обсудим вашу задачу.
            </p>
            <PrimaryCta className="relative mt-7" />
          </div>
        </section>
      </main>

      <footer className="border-t border-rule bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-5 py-6 text-fine text-muted sm:px-8">
          <span>© QAJET</span>
          <Link href="/privacy" className="hover:text-ink">
            Политика конфиденциальности
          </Link>
          <Link href="/terms/suppliers" className="hover:text-ink">
            Условия для поставщиков
          </Link>
          <a href={CONTACTS.instagram} target="_blank" rel="noreferrer" className="hover:text-ink">
            Instagram
          </a>
        </div>
      </footer>
    </div>
  );
}
