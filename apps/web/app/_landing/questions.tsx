import { Plus } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { getProgram } from '../lib/program-brief';
import styles from './questions.module.css';

/** Минимумы берутся из каталога: ответ на сайте не разойдётся с конструктором. */
const minimum = (id: Parameters<typeof getProgram>[0]) => getProgram(id).qtyMin;

const QUESTIONS: { question: string; answer: ReactNode }[] = [
  {
    question: 'Какой минимальный тираж?',
    answer: `Welcome-наборы — от ${minimum('welcome')} получателей, подарки команде — от ${minimum('team-gifts')}, мерч для мероприятия — от ${minimum('event')}. Меньший тираж обсудим отдельно.`,
  },
  {
    question: 'Сколько это стоит?',
    answer: (
      <>
        Цена зависит от состава, тиража и срока, поэтому общего прайса нет. Назовите сумму, в
        которую нужно уложиться, и мы подберём варианты под неё. Итоговую цену закрепим в плане до
        производства.{' '}
        <Link
          href="/collections"
          className="font-medium text-purple underline underline-offset-4 hover:text-ink"
        >
          Указать бюджет на человека
        </Link>
      </>
    ),
  },
  {
    question: 'Когда всё приедет?',
    answer:
      'Срок складывается из согласования макета, производства и доставки. Дата указана в каждом варианте и закрепляется в плане. С вашей стороны сильнее всего помогает быстрый ответ по макету.',
  },
  {
    question: 'С кем договор и кому платить?',
    answer:
      'С QAJET. Вы получаете один договор, один счёт и закрывающие документы. С исполнителями мы рассчитываемся сами.',
  },
  {
    question: 'Что если привезут не то?',
    answer:
      'Вы принимаете поставку в кабинете. Если она не совпала с планом, опишите проблему и откройте спор. Принять заказ после этого сможете только вы.',
  },
];

export function Questions() {
  return (
    <div className="border-t border-rule">
      {QUESTIONS.map(({ question, answer }) => (
        <details key={question} className={styles.item}>
          <summary className={styles.question}>
            {question}
            <Plus size={22} className={styles.icon} aria-hidden="true" />
          </summary>
          <p className="max-w-2xl pr-10 pb-6 text-base leading-normal text-ink/75">{answer}</p>
        </details>
      ))}
    </div>
  );
}
