import { Wordmark } from '@qajet/ui/brand';
import { BarGrow } from '@qajet/ui/motion';
import { ArrowRight, ArrowUpRight, CirclePlay } from 'lucide-react';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { Visual } from './_components/visual';
import craft from './_landing/craft.module.css';
import { DemoVideo } from './_landing/demo-video';
import { FinalKit } from './_landing/final-kit';
import { PublicHeader } from './_landing/header';
import { HeroKit } from './_landing/hero-kit';
import { Kit } from './_landing/kit';
import { KitAnatomy } from './_landing/kit-anatomy';
import { Questions } from './_landing/questions';
import { RoleVideos } from './_landing/role-videos';
import styles from './_landing/showcase.module.css';
import { CONTACTS } from './lib/contacts';
import { LANDING_EXAMPLE_PHRASE } from './lib/landing-example';
import { PROGRAMS } from './lib/program-brief';

const heroVariants = [
  {
    label: 'Рекомендованный',
    amount: 1_180_000,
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
    amount: 1_240_000,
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
/** Общая шкала (§12): длина полосы — доля от самого дорогого варианта. */
const SCALE_MAX = Math.max(...heroVariants.map((variant) => variant.amount));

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
        className={styles.shot}
      />
    ),
  },
  {
    title: 'Мы собираем предложения',
    text: 'Рассылаем запрос подходящим поставщикам, уточняем условия и отсеиваем тех, кто не успеет или не подойдёт. Вы видите, чей сейчас ход и к какой дате ждать.',
    visual: (
      <img
        src="/landing/step-status.webp"
        width={1408}
        height={586}
        loading="lazy"
        decoding="async"
        alt="Экран заказа: статус «Подбираем исполнителей», сейчас ход за QAJET, ожидаемая дата"
        className={styles.shot}
      />
    ),
  },
  {
    title: 'Вы выбираете вариант',
    text: 'Рекомендуемый, дешевле или с запасом по сроку. Сравнивайте полную стоимость с доставкой, а не цену за штуку: дешёвая позиция бывает дороже в итоге из-за минимальной партии.',
    visual: (
      <div className="w-full rounded-card border border-rule bg-surface p-5 sm:p-8">
        <div className="space-y-6">
          {heroVariants.map((variant, i) => (
            <div key={variant.label}>
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <span className="text-fine text-muted">{variant.label}</span>
                <span className="numeric text-sm font-semibold">{variant.total}</span>
              </div>
              <div style={{ width: `${(variant.amount / SCALE_MAX) * 100}%` }}>
                <BarGrow index={i} segments={variant.segments} />
              </div>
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
        className={styles.shot}
      />
    ),
  },
];

/** Только то, что продукт действительно делает, — без обещаний на вырост. */
const REASONS = [
  {
    title: 'Один договор и один счёт',
    text: 'Вместо пяти поставщиков у вас один подрядчик. Расчёты с исполнителями — наша забота.',
  },
  {
    title: 'Видно, почему дешевле',
    text: 'Сравниваем не прайсы, а итог: сроки, минимальные партии и доставку.',
  },
  {
    title: 'Повторить — без повторного описания',
    text: 'Прошлая закупка сохраняется. Следующий такой же заказ не нужно объяснять заново.',
  },
];

/** Число не отрывается от «млн» и «₸» при переносе строки. */
const PHRASE = LANDING_EXAMPLE_PHRASE.replace(/ (?=млн|₸|октября)/g, '\u00a0');

/** Один размер заголовка и одна ширина на все разделы страницы. */
const HEADING = 'text-3xl font-semibold tracking-tight sm:text-[42px] sm:leading-[1.1]';
const SECTION = 'mx-auto max-w-[1380px] scroll-mt-28 px-5 sm:px-10';

/** Лайм — только на тёмном фоне (§12), поэтому цвет кнопки зависит от подложки. */
function PrimaryCta({ onDark = false }: { onDark?: boolean }) {
  const tone = onDark ? 'bg-lime text-ink hover:bg-white' : 'bg-purple text-white hover:bg-ink';
  return (
    <Link
      href="/collections"
      className={`${styles.press} inline-flex min-h-13 items-center justify-center gap-4 rounded-full px-6 py-3 text-base font-semibold ${tone}`}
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
          <div>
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
            <HeroKit />
          </div>
        </section>
        <section
          id="collections"
          aria-labelledby="collections-heading"
          className={`${SECTION} pt-12 sm:pt-18`}
        >
          <h2 id="collections-heading" className={`${styles.sectionTitle} ${HEADING}`}>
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
          id="anatomy"
          aria-labelledby="anatomy-heading"
          className={`${SECTION} pt-16 sm:pt-28`}
        >
          <KitAnatomy headingClass={HEADING} />
        </section>
        <section
          id="demo"
          className="mx-auto mt-16 grid max-w-[1300px] scroll-mt-28 items-center gap-6 rounded-[30px] bg-ink p-6 text-white sm:p-10 lg:grid-cols-[2fr_3fr]"
        >
          <div>
            <h2 className={HEADING}>От заявки до приёмки</h2>
            <p className="mt-4 max-w-md text-white/75">
              Посмотрите, как покупатель выбирает вариант закупки, отслеживает доставку и получает
              документы.
            </p>
          </div>
          <DemoVideo />
        </section>
        <section id="how" aria-labelledby="how-heading" className={`${SECTION} pt-16 sm:pt-28`}>
          <h2 id="how-heading" className={HEADING}>
            Как это работает
          </h2>
          <p className="mt-5 max-w-5xl text-2xl leading-tight font-medium tracking-tight text-balance text-muted sm:text-4xl lg:text-5xl">
            Вы пишете: <span className="text-ink">«{PHRASE}».</span> Остальное ведёт QAJET.
          </p>
          <ol aria-label="Как это работает" className={styles.steps}>
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className={styles.step}
                style={{ '--step': index } as CSSProperties}
              >
                <div className="flex flex-col gap-5 lg:justify-between lg:self-stretch">
                  <span className="numeric text-5xl leading-none font-semibold tracking-tight text-purple lg:text-[96px]">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-2xl leading-tight font-semibold tracking-tight lg:text-[32px]">
                      {step.title}
                    </h3>
                    <p className="mt-3 max-w-md text-base leading-normal text-ink/75">
                      {step.text}
                    </p>
                  </div>
                </div>
                <div className="flex min-w-0 items-center justify-center">{step.visual}</div>
              </li>
            ))}
          </ol>
        </section>

        <section
          id="roles"
          aria-labelledby="roles-heading"
          className={`${SECTION} grid items-start gap-x-14 gap-y-8 pt-16 sm:pt-28 lg:grid-cols-[2fr_3fr]`}
        >
          <div>
            <h2 id="roles-heading" className={HEADING}>
              Как это выглядит у каждой роли
            </h2>
            <p className="mt-4 max-w-2xl text-base text-muted sm:text-lg">
              Один заказ, три стороны. Записано в рабочем интерфейсе QAJET на демо-данных.
            </p>
          </div>
          <RoleVideos />
        </section>

        <section
          id="why"
          aria-labelledby="why-heading"
          className={`${SECTION} grid gap-x-14 gap-y-8 pt-16 sm:pt-28 lg:grid-cols-[2fr_3fr]`}
        >
          <div>
            <h2 id="why-heading" className={HEADING}>
              Почему это проще, чем самим
            </h2>
            <p className="mt-4 max-w-md text-base text-muted sm:text-lg">
              Для HR, маркетинга и офис-менеджеров — для тех, у кого закупки не основная работа и
              нет своего закупщика. Сейчас работаем в Алматы.
            </p>
          </div>
          <ul className="border-t border-rule">
            {REASONS.map((reason) => (
              <li
                key={reason.title}
                className="grid gap-2 border-b border-rule py-6 sm:grid-cols-2 sm:gap-8 sm:py-8"
              >
                <h3 className="text-xl leading-tight font-semibold tracking-tight lg:text-2xl">
                  {reason.title}
                </h3>
                <p className="text-base leading-normal text-ink/75">{reason.text}</p>
              </li>
            ))}
          </ul>
          <div className={craft.strip}>
            {[
              ['thread', 'Вышивка'],
              ['steel', 'Гравировка'],
              ['ink', 'Печать'],
            ].map(([asset, caption]) => (
              <figure key={asset}>
                <div className={craft.frame}>
                  <Visual
                    asset={`4/${asset}`}
                    height={800}
                    sizes="(max-width:639px) 78vw, (max-width:1280px) 31vw, 400px"
                  />
                </div>
                <figcaption className="mt-3 text-base font-medium text-ink">{caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section
          id="questions"
          aria-labelledby="questions-heading"
          className={`${SECTION} grid gap-x-14 gap-y-8 pt-16 sm:pt-28 lg:grid-cols-[2fr_3fr]`}
        >
          <h2 id="questions-heading" className={HEADING}>
            Вопросы перед первой закупкой
          </h2>
          <Questions />
        </section>

        {/* Финал: то же главное действие, что наверху, и живой контакт — с телефона
            кнопка «Обсудить задачу» из шапки не видна. */}
        <section
          aria-labelledby="cta-heading"
          className="mx-auto mt-16 mb-5 grid max-w-[1300px] items-center gap-x-10 overflow-hidden rounded-[30px] bg-[#14141A] p-6 py-10 text-white sm:mt-28 sm:p-10 lg:grid-cols-[3fr_2fr] lg:px-14"
        >
          <div className="lg:py-10">
            <h2 id="cta-heading" className={HEADING}>
              Опишите задачу&nbsp;— мы вернёмся с вариантами
            </h2>
            <p className="mt-4 max-w-xl text-white/75 sm:text-lg">
              Сервис готовится к первым пилотным закупкам. Соберите пример набора сами или напишите
              нам — обсудим вашу задачу.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <PrimaryCta onDark />
              <a
                href={CONTACTS.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 font-medium underline decoration-white/40 underline-offset-4 hover:decoration-white"
              >
                Написать в WhatsApp
              </a>
            </div>
          </div>
          <div className="mx-auto mt-6 w-full max-w-[420px] lg:mt-0">
            <FinalKit />
          </div>
        </section>
      </main>

      <footer>
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center gap-x-6 px-7 py-5 text-sm text-muted sm:px-15 [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center [&>a:hover]:text-ink">
          <span className="inline-flex min-h-11 items-center gap-2">
            © <Wordmark width={91} />
          </span>
          <Link href="/privacy">Политика конфиденциальности</Link>
          <Link href="/terms/suppliers">Условия для поставщиков</Link>
          <a href={CONTACTS.whatsapp} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
          <a href={CONTACTS.instagram} target="_blank" rel="noreferrer">
            Instagram
          </a>
        </div>
      </footer>
    </div>
  );
}
