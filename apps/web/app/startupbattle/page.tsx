import { launchPolicy, price } from '@qajet/engine/economics';
import { Wordmark } from '@qajet/ui/brand';
import { cn } from '@qajet/ui/lib/cn';
import { ScrollReveal } from '@qajet/ui/motion';
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowUpRight,
  Link as LinkIcon,
  ListChecks,
  MessageCircle,
  Package,
  TrendingUp,
} from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { MIN_CLOSED_ORDERS_BEFORE_LEARNED_WEIGHTS } from '../lib/match-weights';
import styles from './startupbattle.module.css';
import {
  Comparison,
  Header,
  ImpactCalculator,
  LearningDemo,
  MoneyCountUp,
} from './startupbattle-client';

const description =
  'QAJET — внешний отдел закупок для бизнеса в Алматы. Алгоритм учится на согласованных ценах и фактических сроках, чтобы заранее выявлять риски закупки.';

export const metadata: Metadata = {
  title: 'Самообучающийся алгоритм закупок QAJET',
  description,
  openGraph: {
    title: 'QAJET | Самообучающийся алгоритм закупок',
    description,
    type: 'website',
    locale: 'ru_RU',
    siteName: 'QAJET',
  },
  twitter: { card: 'summary_large_image', title: 'QAJET | внешний отдел закупок', description },
};

const contact = 'https://www.instagram.com/qajet.io/';
const whatsapp = 'https://wa.me/77000204791';
const linkedin = 'https://www.linkedin.com/in/elazart?utm_source=vizitkastartup';
const pitch = process.env.NEXT_PUBLIC_PITCH_PDF_URL?.trim() || '/startupbattle/QAJET-pitch.pdf';
// Слайд 6 моделирует стандартный заказ. Условия действующих заказов не меняются.
const example = price(launchPolicy, { lines: [{ cost: 500000 }], minutes: 300 });

export default function StartupBattlePage() {
  return (
    <div className={styles.page}>
      <a className={styles.skip} href="#main">
        Перейти к содержимому
      </a>
      <Header />

      <main id="main" className={styles.main}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div>
            <p className={styles.eyebrow}>
              <span className={styles.dot} /> B2B-закупки · Алматы · MVP
            </p>
            <h1 id="hero-title">
              Каждая закупка <span>делает следующую умнее.</span>
            </h1>
            <p className={styles.heroDescription}>
              Самообучающийся алгоритм QAJET помогает выбрать поставщика, который успеет к нужной
              дате. Координатор ведёт переговоры, а ваша команда утверждает план.
            </p>
            <div className={cn(styles.heroActions)}>
              <a href="#product" className={`${styles.button} ${styles.limeButton}`}>
                Сравнить планы <ArrowDown size={17} aria-hidden="true" />
              </a>
              <a href={pitch} target="_blank" rel="noreferrer" className={styles.deckLink}>
                Питч-дек · PDF <ArrowUpRight size={16} aria-hidden="true" />
                <span className={styles.srOnly}> (PDF, новая вкладка)</span>
              </a>
            </div>
          </div>
          <LearningDemo />
        </section>

        <section id="how-it-works" className={styles.story}>
          <p className={styles.kicker}>Проблема · Закупки мерча</p>
          <h2>Сколько времени уходит на одну закупку?</h2>
          <p>
            При подготовке события на 200 человек у сооснователя QAJET ушло около двух недель на
            закупки. Когда информация о срывах остаётся в личных чатах, следующему организатору
            приходится собирать её заново.
          </p>
          <div className={styles.handoff}>
            {[
              [
                'Одна заявка вместо десятков сообщений',
                'Сотрудник указывает тираж, бюджет и дату. Переписку с поставщиками и контроль производства берёт на себя координатор QAJET.',
              ],
              [
                'Решение с объяснением',
                'Сотрудник видит полную стоимость, прогноз доставки и причину выбора. Ему остаётся утвердить вариант и принять заказ.',
              ],
              [
                'Опыт остаётся в компании',
                'После приёмки система сравнивает прогноз с результатом. Следующий сотрудник получает обновлённую оценку без поисков в старых чатах.',
              ],
            ].map(([title, body]) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </section>
        <section className={styles.method} id="learning" aria-labelledby="method-title">
          <div>
            <p className={styles.kicker}>Самообучение · MVP</p>
            <h2 id="method-title">
              Что QAJET узнаёт <span>после приёмки</span>
            </h2>
            <p>
              Прайс показывает, что поставщик обещает сегодня. История заказов показывает, как он
              выполняет обещания. Эти данные помогают оценивать риск ещё до следующего заказа.
            </p>
            <p>
              Сейчас показываем механику на демонстрационных данных. Точность прогнозов на
              коммерческих заказах проверим в пилоте.
            </p>
          </div>
          <ol>
            <li>
              <span>01</span>
              <div>
                <h3>Кто успеет к дате</h3>
                <p>
                  Сравниваем заявленный срок с фактическим. Чем меньше наблюдений, тем слабее одна
                  задержка влияет на прогноз.
                </p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <h3>Какой бюджет заложить</h3>
                <p>
                  Сверяем предварительную оценку со стоимостью согласованного плана. Ошибки прошлых
                  расчётов помогают определить запас по категории.
                </p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <h3>Кому отправить следующий запрос</h3>
                <p>
                  Учитываем, кто получал запросы и кого выбрали. После{' '}
                  {MIN_CLOSED_ORDERS_BEFORE_LEARNED_WEIGHTS} закрытых заказов алгоритм может
                  применять накопленный опыт для настройки приоритетов поставщиков.
                </p>
              </div>
            </li>
          </ol>
        </section>
        <section id="product" className={styles.estimate} aria-labelledby="cost-title">
          <div>
            <p className={styles.kicker}>Интерактивное демо · 100 наборов</p>
            <h2 id="cost-title">
              Как выбрать поставщика, если <span>срок изменился?</span>
            </h2>
            <p>
              В этом примере у второго поставщика товар на 80 000 ₸ дешевле. Но нанесение и доставка
              меняют итог. Какой вариант стоит согласовать?
            </p>
            <p>
              Выберите, сколько дней осталось до события. Для каждого срока алгоритм проверяет два
              предложения и выбирает подходящий план.
            </p>
          </div>
          <Comparison />
        </section>

        <section id="impact" className={styles.impact} aria-labelledby="impact-title">
          <div>
            <p className={styles.kicker}>Ценность для бизнеса</p>
            <h2 id="impact-title">Сколько часов может вернуть себе команда?</h2>
            <p>
              Укажите число заказов и активное время сотрудника на один заказ. Включите поиск
              поставщиков, переписку, сверку смет и контроль сроков.
            </p>
            <p>
              Для сравнения с QAJET оставьте время на заявку, согласование и приёмку. Производство и
              ожидание доставки в расчёт не входят.
            </p>
          </div>
          <ImpactCalculator />
        </section>
        <section id="scale" className={styles.story}>
          <p className={styles.kicker}>План роста</p>
          <h2>Начинаем с мерча в Алматы</h2>
          <p>
            В одном наборе для события сходятся несколько поставщиков, нанесение логотипа и доставка
            к фиксированной дате. На таких заказах можно проверить и прогноз сроков, и полную
            стоимость.
          </p>
          <div className={styles.handoff}>
            <div>
              <h3>Сначала · Мерч</h3>
              <p>
                Проверим, обращаются ли HR-команды и организаторы мероприятий за следующим тиражом.
              </p>
            </div>
            <div>
              <h3>Далее · Упаковка и полиграфия</h3>
              <p>
                Проверим, можно ли применять тот же подбор для коробок, буклетов и материалов к
                событиям. Для каждой категории нужна своя история цен.
              </p>
            </div>
            <div>
              <h3>Затем · Другие города</h3>
              <p>
                Расширение зависит от числа местных поставщиков и точности прогноза доставки.
                Сначала проверим эти показатели в Алматы.
              </p>
            </div>
          </div>
        </section>
        <section className={`${styles.section} ${styles.economics}`} aria-labelledby="model-title">
          <ScrollReveal className={cn(styles.modelCopy)}>
            <p className={styles.kicker}>Бизнес-модель</p>
            <h2 id="model-title">
              Как устроена <span>наценка</span>
            </h2>
            <p>
              Сервисная наценка к стоимости товаров и работ поставщиков. Она покрывает подбор,
              сравнение предложений и сопровождение закупки.
            </p>
            <div className={styles.commission}>
              {launchPolicy.defaultBps / 100}
              <span>%</span>
            </div>
            <p className={styles.modelNote}>
              Гипотеза пилота. Здесь считаем наценку на закупку вместо комиссии из демо выше.
              Доставка рассчитывается отдельно.
            </p>
          </ScrollReveal>
          <div className={styles.modelDetails}>
            <ScrollReveal className={cn(styles.example)}>
              <p className={styles.kicker}>Пример одного заказа</p>
              <div>
                <span>Стоимость поставщиков</span>
                <strong>
                  <MoneyCountUp value={example.purchase} />
                </strong>
              </div>
              <div>
                <span>Выручка без доставки</span>
                <strong>
                  <MoneyCountUp value={example.revenue} />
                </strong>
              </div>
              <div className={styles.exampleTotal}>
                <span>Вклад заказа</span>
                <strong>
                  <MoneyCountUp value={example.contribution ?? 0} />
                </strong>
              </div>
              <small>
                Учтены пять часов работы ({example.labor?.toLocaleString('ru-RU')} ₸) и резерв
                потерь ({example.reserve.toLocaleString('ru-RU')} ₸). Постоянные расходы и налоги
                ещё предстоит вычесть.
              </small>
            </ScrollReveal>
          </div>
        </section>
        <section id="progress" className={styles.pilot}>
          <p className={styles.kicker}>Исследование спроса</p>
          <h2>Что проверим в пилоте</h2>
          <p>
            В исследовании участвовали 6 университетов, 2 event-агентства и дочерняя компания банка.
            В пилоте сравним похожие заказы с QAJET и без него.
          </p>
          <p>
            Сравним точность прогноза QAJET с обещанным сроком. Замерим время сотрудника и
            координатора, число уточнений и долю заказов в срок. После приёмки спросим, насколько
            напряжённым был процесс. Подтверждённых данных об экономии времени пока нет.
          </p>
          <h3>Цели пилота в Алматы</h3>
          <ul>
            {['5 компаний', '10 заказов', '2 повторных клиента'].map((goal) => (
              <li key={goal}>{goal}</li>
            ))}
          </ul>
        </section>
        <section id="contact" className={styles.section} aria-labelledby="contact-title">
          <div className={styles.contactGrid}>
            <ScrollReveal>
              <p className={styles.kicker}>Команда QAJET</p>
              <h2>
                Знаем закупки
                <br />
                <span>с обеих сторон.</span>
              </h2>
              <div className={styles.founders}>
                <ScrollReveal delay={0.06}>
                  <Image
                    className={styles.avatar}
                    src="/startupbattle/founder-ilyas.webp"
                    alt=""
                    width={46}
                    height={46}
                  />
                  <div>
                    <h3>Ильяс Азелханов</h3>
                    <p>Сооснователь</p>
                    <small>Продукт · Продажи · Закупки</small>
                  </div>
                </ScrollReveal>
                <ScrollReveal delay={0.12}>
                  <Image
                    className={styles.avatar}
                    src="/startupbattle/founder-aruzhan.webp"
                    alt=""
                    width={46}
                    height={46}
                  />
                  <div>
                    <h3>Аружан Каримова</h3>
                    <p>Сооснователь</p>
                    <small>Маркетинг · Операции · Клиенты</small>
                  </div>
                </ScrollReveal>
              </div>
            </ScrollReveal>
            <ScrollReveal delay={0.1} from="right" className={cn(styles.contactCard)}>
              <p className={styles.kicker}>Пилот · Алматы</p>
              <h2 id="contact-title">
                Поможете найти <span>пилотного партнёра?</span>
              </h2>
              <p>
                Ищем знакомства с HR-командами и организаторами событий в Алматы, которые регулярно
                заказывают мерч. На встрече покажем расчёт и обсудим условия пилота.
              </p>
              <a
                href={contact}
                target="_blank"
                rel="noreferrer"
                className={`${styles.button} ${styles.limeButton}`}
              >
                Написать @qajet.io <ArrowUpRight size={18} aria-hidden="true" />
                <span className={styles.srOnly}> (Instagram, новая вкладка)</span>
              </a>
              <div className={styles.contactLinks}>
                <a href={whatsapp} target="_blank" rel="noreferrer" className={styles.contactLink}>
                  <MessageCircle size={16} aria-hidden="true" /> +7 700 020 47 91
                  <span className={styles.srOnly}> (WhatsApp, новая вкладка)</span>
                </a>
                <a href={linkedin} target="_blank" rel="noreferrer" className={styles.contactLink}>
                  <LinkIcon size={16} aria-hidden="true" /> LinkedIn
                  <span className={styles.srOnly}> (новая вкладка)</span>
                </a>
              </div>
              <a className={styles.download} href={pitch} download="QAJET-pitch.pdf">
                <ArrowDownToLine size={17} aria-hidden="true" /> Скачать презентацию · PDF
              </a>
            </ScrollReveal>
          </div>
        </section>
      </main>

      <nav className={styles.mobileTabbar} aria-label="Быстрая навигация">
        <a href="#how-it-works">
          <ListChecks size={18} aria-hidden="true" />
          Ценность
        </a>
        <a href="#product">
          <Package size={18} aria-hidden="true" />
          Демо
        </a>
        <a href="#progress">
          <TrendingUp size={18} aria-hidden="true" />
          Прогресс
        </a>
        <a href="#contact" className={cn(styles.mobileTabbarCta)}>
          <MessageCircle size={18} aria-hidden="true" />
          Пилот
        </a>
      </nav>

      <footer className={styles.footer}>
        <Link href="/" aria-label="QAJET, главная" className={styles.logo}>
          <Wordmark width={110} />
        </Link>
        <p>
          Қажет значит «нужно».
          <br />
          Больше времени для вашего бизнеса.
        </p>
        <span>Алматы · 2026</span>
        <a href="#main">Наверх ↑</a>
      </footer>
    </div>
  );
}
