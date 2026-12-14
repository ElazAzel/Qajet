import { Visual } from '../_components/visual';
import styles from './kit-anatomy.module.css';

/** Слои снизу вверх: так же они лежат в коробке и накладываются на схеме. */
const PARTS = [
  {
    id: 'box',
    name: 'Коробка и сборка',
    maker: 'Упаковочный цех',
    text: 'Сборка начинается, когда привезли всё остальное. Если опаздывает один исполнитель, ждёт весь набор.',
  },
  {
    id: 'notebook',
    name: 'Блокнот',
    maker: 'Типография',
    text: 'Обложка, блок и печать. Макет согласуют заранее: после запуска тиража ошибку уже не исправить.',
  },
  {
    id: 'tumbler',
    name: 'Термокружка',
    maker: 'Склад и гравировка',
    text: 'Одна модель нужна сразу на весь тираж. До гравировки согласуют место и размер логотипа.',
  },
  {
    id: 'shirt',
    name: 'Футболка',
    maker: 'Печать на ткани',
    text: 'Нужны размеры всех получателей. Настройка печати делится на тираж, поэтому малая партия выходит дороже за штуку.',
  },
] as const;

export function KitAnatomy({ headingClass }: { headingClass: string }) {
  return (
    <div className={styles.layout}>
      <div className={styles.stage}>
        {PARTS.map((part) => (
          <div className={styles.wrap} key={part.id}>
            <Visual
              asset={`3/${part.id}`}
              height={800}
              sizes="(min-width:1024px) 460px, 360px"
              data-layer={part.id}
              className={styles.layer}
            />
          </div>
        ))}
      </div>
      <div className="min-w-0">
        <h2 id="anatomy-heading" className={headingClass}>
          Один набор — четыре производства
        </h2>
        <p className="mt-4 max-w-xl text-base text-muted sm:text-lg">
          У каждого своя цена, свой минимум и свой срок. Откройте часть набора и посмотрите, что за
          ней стоит.
        </p>
        <div className="mt-7 border-t border-rule">
          {PARTS.toReversed().map((part) => (
            <details key={part.id} name="kit-part" data-part={part.id} className={styles.part}>
              <summary className={styles.summary}>
                <span className="text-xl font-semibold tracking-tight">{part.name}</span>
                <span className="text-sm text-muted">{part.maker}</span>
              </summary>
              <p className="max-w-xl pb-5 text-base leading-normal text-ink/75">{part.text}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 max-w-xl text-lg leading-snug font-medium">
          С QAJET это один договор, один план и одна дата.
        </p>
      </div>
    </div>
  );
}
