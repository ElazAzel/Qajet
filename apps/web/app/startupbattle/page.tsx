import { launchPolicy, price } from '@qajet/engine/economics';
import { Wordmark } from '@qajet/ui/brand';
import { cn } from '@qajet/ui/lib/cn';
import { ScrollReveal } from '@qajet/ui/motion';
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowUpRight,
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
import { Comparison, Header, MoneyCountUp } from './startupbattle-client';

const description =
  'QAJET — внешний отдел закупок для бизнеса в Алматы. Алгоритм учится на согласованных ценах и фактических сроках, чтобы заранее выявлять риски закупки.';

export const metadata: Metadata = {
  title: 'Внешний отдел закупок для HR и маркетинга',
  description,
  openGraph: {
    title: 'QAJET | Внешний отдел закупок для HR и маркетинга',
    description,
    type: 'website',
    locale: 'ru_RU',
    siteName: 'QAJET',
  },
  twitter: { card: 'summary_large_image', title: 'QAJET | внешний отдел закупок', description },
};

const contact = 'https://www.instagram.com/qajet.io/';
const whatsapp = 'https://wa.me/77000204791';
const clientUrl =
  whatsapp +
  '?text=' +
  encodeURIComponent(
    'Здравствуйте! Хотим обсудить пилот QAJET для заказа мерча в Алматы. Подскажите, что нужно для расчёта?',
  );
const juryUrl =
  whatsapp +
  '?text=' +
  encodeURIComponent(
    'Здравствуйте! Хочу познакомить QAJET с командой HR или маркетинга для пилота в Алматы. Давайте обсудим знакомство.',
  );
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
              <span className={styles.dot} />
              Алматы · MVP собран · Набираем пилот
            </p>
            <h1 id="hero-title">
              Внешний отдел закупок <span>для HR и маркетинга</span>
            </h1>
            <p className={styles.heroDescription}>
              Вы задаёте бюджет и дату. Мы подбираем поставщиков мерча, согласуем образец и ведём
              заказ до доставки.
            </p>
            <p className={styles.promise}>
              Алгоритм учится на прошлых заказах и показывает риск опоздания до согласования сметы.
            </p>
            <div className={styles.heroActions}>
              <a
                className={cn(styles.button, styles.limeButton)}
                href={clientUrl}
                target="_blank"
                rel="noreferrer"
              >
                Пилот в WhatsApp <ArrowUpRight size={17} />
              </a>
              <a className={styles.deckLink} href={pitch} target="_blank" rel="noreferrer">
                Питч-дек · PDF <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
          <Image
            className={styles.kit}
            src="/visual/2/welcome-1280.webp"
            width={1280}
            height={1280}
            sizes="(max-width:760px) 85vw, 520px"
            preload
            alt="Пример набора для сотрудника с футболкой, бутылкой и блокнотом"
          />
        </section>
        <section className={styles.story} id="how-it-works">
          <p className={styles.kicker}>Опыт сооснователя · Событие на 200 человек</p>
          <h2>Две недели на один заказ мерча</h2>
          <p>
            Около двух недель ушло на закупки к мероприятию с бюджетом 2 млн ₸. Для организатора это
            ещё одна работа параллельно с подготовкой события.
          </p>
          <div className={styles.handoff}>
            <div>
              <h3>Ответы в разных чатах</h3>
              <p>
                Один поставщик ждёт макет, второй уточняет тираж. Организатору приходится напоминать
                каждому о сроках.
              </p>
            </div>
            <div>
              <h3>Сметы трудно сравнить</h3>
              <p>
                В одном предложении печать включена, в другом её считают отдельно. Доставка может
                изменить итог.
              </p>
            </div>
            <div>
              <h3>Дату не перенести</h3>
              <p>
                Если подрядчик сорвал срок, искать замену и объяснять задержку команде приходится
                организатору.
              </p>
            </div>
          </div>
        </section>
        <section id="process" className={styles.process}>
          <p className={styles.kicker}>Как работает QAJET · Экраны MVP с демоданными</p>
          <h2>Одна заявка. Один подрядчик.</h2>
          <div className={styles.views}>
            {[
              [
                'buyer',
                'Заявка',
                'Укажите тираж, бюджет и дату. В кабинете видны заказы и решения, которые ждут вашего согласования.',
                'Кабинет покупателя со списком заказов',
              ],
              [
                'supplier',
                'Предложения',
                'QAJET подбирает поставщиков по тиражу, технологии и городу. Каждый получает запрос и присылает свои условия.',
                'Кабинет поставщика с запросами цен',
              ],
              [
                'concierge',
                'Согласование',
                'Координатор собирает смету и согласует с вами образец. Затем следит за производством и доставкой.',
                'Очередь заказов и статусы согласования',
              ],
              [
                'learning',
                'Приёмка и обучение',
                'Вы принимаете заказ. QAJET сравнивает фактический срок с обещанным и уточняет прогноз для следующей закупки.',
                'Экран анализа ошибок прогноза',
              ],
            ].map(([id, title, body, alt], i) => (
              <article key={id}>
                <h3>
                  <span>0{i + 1}</span>
                  {title}
                </h3>
                <p>{body}</p>
                <div className={styles.screen}>
                  <Image
                    src={`/startupbattle/${id}.webp`}
                    width={1440}
                    height={900}
                    alt={alt ?? ''}
                    sizes="(max-width:760px) 100vw, 600px"
                  />
                </div>
              </article>
            ))}
          </div>
          <a href="#product" className={cn(styles.button, styles.demoLink)}>
            Сравнить планы <ArrowDown size={16} />
          </a>
        </section>
        <section id="product" className={styles.estimate} aria-labelledby="cost-title">
          <div>
            <p className={styles.kicker}>Демо · 100 наборов для команды</p>
            <h2 id="cost-title">
              Дешёвый товар не значит <span>дешёвый заказ</span>
            </h2>
            <p>
              У поставщика Б товар стоит на 80 000 ₸ меньше. Но с нанесением, наценкой и доставкой
              его план дороже.
            </p>
            <p>
              Сократите срок с 14 до 7 дней. Посмотрите, как история поставщика меняет выбор, даже
              когда его цена выгоднее.
            </p>
          </div>
          <Comparison />
        </section>
        <section className={styles.method} id="learning">
          <div>
            <p className={styles.kicker}>Как QAJET учится</p>
            <h2>
              Прайс показывает обещание. <span>История показывает факт.</span>
            </h2>
            <p>
              В примере поставщик А трижды обещал изготовить тираж за 6 дней, а тратил 12. Пока
              наблюдений мало, алгоритм учитывает половину задержки. С доставкой получается 10 дней
              вместо 7.
            </p>
            <p>
              Этот опыт доступен и следующему сотруднику. Ему не придётся искать старую переписку,
              чтобы узнать о задержках.
            </p>
          </div>
          <ol>
            <li>
              <span>01</span>
              <div>
                <h3>Сроки</h3>
                <p>
                  После приёмки сравниваем обещанный срок с фактическим. Чем длиннее история, тем
                  сильнее она влияет на прогноз.
                </p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <h3>Бюджет</h3>
                <p>
                  Сравниваем предварительную оценку со стоимостью согласованного плана. По ошибкам
                  прошлых расчётов уточняем запас для категории.
                </p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <h3>Подбор поставщиков</h3>
                <p>
                  Учитываем, кому отправили запрос и кого выбрали. После того как накопится{' '}
                  {MIN_CLOSED_ORDERS_BEFORE_LEARNED_WEIGHTS} закрытых заказов, алгоритм может
                  применять обновлённые веса при подборе.
                </p>
              </div>
            </li>
          </ol>
        </section>
        <section id="progress" className={styles.pilot}>
          <p className={styles.kicker}>Статус проекта</p>
          <h2>От MVP к первым пилотам</h2>
          <p>
            <b>Сделано.</b> Собрали MVP от заявки до приёмки. В исследовании спроса участвовали 6
            университетов, 2 event-агентства и дочерняя компания банка.
          </p>
          <p>
            <b>Ещё предстоит доказать.</b> Участие в исследовании не подтверждает продажи.
            Коммерческих данных об экономии времени и точности прогнозов пока нет.
          </p>
          <p>
            <b>Что измерим.</b> Сравним рабочие часы сотрудника и число уточнений на похожих заказах
            с QAJET и без него. Проверим, чей прогноз ближе к дате приёмки — поставщика или
            алгоритма.
          </p>
          <h3>Цели пилота в Алматы</h3>
          <ul>
            <li>5 компаний</li>
            <li>10 заказов</li>
            <li>2 повторных клиента</li>
          </ul>
        </section>
        <section className={`${styles.section} ${styles.economics}`} aria-labelledby="model-title">
          <ScrollReveal className={cn(styles.modelCopy)}>
            <p className={styles.kicker}>Бизнес-модель</p>
            <h2 id="model-title">
              Что остаётся <span>с заказа</span>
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
              Модель для пилота. Наценку считаем от закупочной стоимости. Доставка рассчитывается
              отдельно.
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
              <div>
                <span>Работа · 5 часов</span>
                <strong>−{example.labor?.toLocaleString('ru-RU')} ₸</strong>
              </div>
              <div>
                <span>Резерв на потери</span>
                <strong>−{example.reserve.toLocaleString('ru-RU')} ₸</strong>
              </div>
              <div className={styles.exampleTotal}>
                <span>Вклад заказа</span>
                <strong>
                  <MoneyCountUp value={example.contribution ?? 0} />
                </strong>
              </div>
              <small>
                Вклад равен выручке за вычетом закупки, труда и резерва. Постоянные расходы и налоги
                сюда не входят.
              </small>
            </ScrollReveal>
          </div>
        </section>

        <section className={styles.story} id="market">
          <p className={styles.kicker}>Рынок и альтернативы</p>
          <h2>С чего начинаем и с кем конкурируем</h2>
          <p>
            Первый сегмент — HR и маркетинг компаний Алматы, которые регулярно заказывают наборы для
            сотрудников и мероприятий.
          </p>
          <div className={styles.matrix}>
            <table>
              <caption>Как команда организует закупку</caption>
              <thead>
                <tr>
                  <th scope="col">Вариант</th>
                  <th scope="col">Кто ведёт заказ</th>
                  <th scope="col">Как проверяют срок</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Своими силами</th>
                  <td>HR или маркетолог</td>
                  <td>По переписке и опыту коллег</td>
                </tr>
                <tr>
                  <th scope="row">Агентство</th>
                  <td>Менеджер агентства</td>
                  <td>По процессу конкретного агентства</td>
                </tr>
                <tr>
                  <th scope="row">QAJET</th>
                  <td>Координатор QAJET</td>
                  <td>По истории исполнения с объяснением прогноза</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Если компании вернутся за повторными заказами, проверим спрос на упаковку и полиграфию.
            Для выхода в другие города потребуется местная база поставщиков и история доставки.
          </p>
        </section>
        <section className={cn(styles.section, styles.contactGrid)} id="team">
          <div>
            <p className={styles.kicker}>Письмо основателей</p>
            <h2>
              Почему мы создали <span>QAJET</span>
            </h2>
            <p className={styles.letter}>
              Мы знаем, каково это — готовить событие и одновременно выяснять, где тираж и успеет ли
              курьер. Мы хотим, чтобы опыт каждой закупки оставался у команды. Поэтому берём на себя
              работу с подрядчиками и показываем, на чём основана наша рекомендация.
            </p>
          </div>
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
        </section>
        <section id="contact" className={styles.requests}>
          <div className={styles.contactCard}>
            <p className={styles.kicker}>Для HR и маркетинга</p>
            <h2>
              Есть заказ <span>в Алматы?</span>
            </h2>
            <p>
              Пришлите тираж, бюджет и дату. Для пилота подготовим сравнение полной стоимости и
              сроков, согласуем образец и возьмём на себя сопровождение заказа.
            </p>
            <a
              href={clientUrl}
              target="_blank"
              rel="noreferrer"
              className={cn(styles.button, styles.limeButton)}
            >
              Написать в WhatsApp <MessageCircle size={17} />
            </a>
            <a href={contact} className={styles.download} target="_blank" rel="noreferrer">
              Написать @qajet.io <ArrowUpRight size={16} />
            </a>
          </div>
          <div className={styles.contactCard}>
            <p className={styles.kicker}>Для жюри и инвесторов</p>
            <h2>
              Познакомьте нас <span>с командой</span>
            </h2>
            <p>
              Ищем руководителей HR и маркетинга с запланированным тиражом мерча. На встрече покажем
              расчёт на их задаче и договоримся, как измерить результат.
            </p>
            <a
              href={juryUrl}
              target="_blank"
              rel="noreferrer"
              className={cn(styles.button, styles.limeButton)}
            >
              Предложить знакомство <ArrowUpRight size={17} />
            </a>
            <a className={styles.download} href={pitch} download="QAJET-pitch.pdf">
              <ArrowDownToLine size={17} /> Скачать презентацию · PDF
            </a>
          </div>
        </section>
      </main>

      <nav className={styles.mobileTabbar} aria-label="Быстрая навигация">
        <a href="#process">
          <ListChecks size={18} aria-hidden="true" />
          Процесс
        </a>
        <a href="#product">
          <Package size={18} aria-hidden="true" />
          Демо
        </a>
        <a href="#progress">
          <TrendingUp size={18} aria-hidden="true" />
          Статус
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
