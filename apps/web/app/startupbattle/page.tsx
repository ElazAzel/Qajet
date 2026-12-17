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
import styles from './startupbattle.module.css';
import { Comparison, Header, KitSelector, MoneyCountUp } from './startupbattle-client';

const description =
  'QAJET — внешний отдел закупок для бизнеса в Алматы. Собираем мерч для команд, от подбора поставщиков до упаковки и доставки.';

export const metadata: Metadata = {
  title: 'Мерч для команды под ключ в Алматы',
  description,
  openGraph: {
    title: 'QAJET | Мерч для команды под ключ в Алматы',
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
              <span className={styles.dot} /> Алматы · Пилот QAJET
            </p>
            <h1 id="hero-title">
              Мерч для команды <span>под ключ.</span>
            </h1>
            <p className={styles.heroDescription}>
              Скажите, сколько наборов нужно, к какой дате и на какой бюджет. Мы подберём
              поставщиков, согласуем образец и организуем доставку.
            </p>
            <div className={cn(styles.heroActions)}>
              <a href="#product" className={`${styles.button} ${styles.limeButton}`}>
                Выбрать набор <ArrowDown size={17} aria-hidden="true" />
              </a>
              <a href={pitch} target="_blank" rel="noreferrer" className={styles.deckLink}>
                Питч-дек · PDF <ArrowUpRight size={16} aria-hidden="true" />
                <span className={styles.srOnly}> (PDF, новая вкладка)</span>
              </a>
            </div>
          </div>
          <Image
            className={styles.kit}
            src="/visual/2/welcome-1280.webp"
            width={1280}
            height={1280}
            sizes="(max-width: 760px) 90vw, 550px"
            preload
            alt="Набор QAJET в подарочной коробке с футболкой, бутылкой и блокнотом"
          />
        </section>
        <section id="how-it-works" className={styles.steps} aria-label="Как работает QAJET">
          {[
            ['Заявка', 'Пришлите логотип, тираж и дату. Опишите, кому предназначен набор.'],
            [
              'Согласование',
              'Сравните варианты с учётом нанесения и доставки. Утвердите смету и образец.',
            ],
            ['Доставка', 'Мы координируем производство и упаковку. Вы принимаете готовые наборы.'],
          ].map(([title, body], i) => (
            <div key={title}>
              <span>0{i + 1}</span>
              <h2>{title}</h2>
              <p>{body}</p>
            </div>
          ))}
        </section>
        <section id="product" className={styles.selection} aria-labelledby="product-title">
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.kicker}>Примеры комплектации</p>
              <h2 id="product-title">
                Для кого <span>собираем набор?</span>
              </h2>
            </div>
            <p>
              Выберите пример и запросите расчёт в WhatsApp. Состав, цвета и упаковку можно изменить
              под ваш бренд и бюджет.
            </p>
          </div>
          <KitSelector whatsapp={whatsapp} />
        </section>
        <section className={styles.estimate} aria-labelledby="cost-title">
          <div>
            <p className={styles.kicker}>Пример сметы · 100 наборов</p>
            <h2 id="cost-title">
              Почему дешевле за штуку <span>выходит дороже?</span>
            </h2>
            <p>
              Во втором варианте сами товары стоят на 80 000 ₸ меньше. Но нанесение и доставка
              обходятся дороже, и итоговая сумма растёт.
            </p>
            <p>
              Цифры иллюстрируют сравнение предложений. Для вашего тиража мы рассчитаем отдельную
              смету.
            </p>
          </div>
          <Comparison />
        </section>
        <section id="progress" className={styles.pilot}>
          <p className={styles.kicker}>Исследование спроса</p>
          <h2>С кем мы говорили</h2>
          <p>
            В исследовании участвовали 6 университетов, 2 event-агентства и дочерняя компания банка.
            Теперь хотим проверить, сколько команд вернутся за следующим заказом.
          </p>
          <h3>Цели пилота в Алматы</h3>
          <ul>
            {['5 компаний', '10 заказов', '2 повторных клиента'].map((goal) => (
              <li key={goal}>{goal}</li>
            ))}
          </ul>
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
              <p className={styles.kicker}>Открыты к пилотам и партнёрствам</p>
              <h2 id="contact-title">
                Обсудим набор <span>для вашей команды?</span>
              </h2>
              <p>Пришлите тираж, бюджет и дату. Если пока есть только идея, начнём с неё.</p>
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
          Как работает
        </a>
        <a href="#product">
          <Package size={18} aria-hidden="true" />
          Наборы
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
