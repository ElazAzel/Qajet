import type { StampTone } from '@qajet/ui/motion';

/**
 * Человеко-читаемые подписи и тон пилюли для каждой стадии заказа —
 * agents.md §6, машина состояний дословно. Общий источник для доски
 * консьержа, карточки заказа и (позже) таймлайна покупателя, чтобы стадия
 * не переводилась в разных местах по-разному.
 */
export type OrderState =
  | 'draft'
  | 'estimated'
  | 'prepaid'
  | 'rfq_sent'
  | 'quotes_received'
  | 'plan_proposed'
  | 'plan_approved'
  | 'suppliers_paid'
  | 'in_production'
  | 'shipped'
  | 'delivered'
  | 'accepted'
  | 'closed'
  | 'awaiting_internal_approval'
  | 'on_hold'
  | 'cancelled'
  | 'disputed';

export const ORDER_STATE_LABEL: Record<OrderState, string> = {
  draft: 'Черновик',
  estimated: 'Оценён',
  prepaid: 'Предоплачен',
  rfq_sent: 'RFQ отправлен',
  quotes_received: 'КП получены',
  plan_proposed: 'План предложен',
  plan_approved: 'План утверждён',
  suppliers_paid: 'Поставщики оплачены',
  in_production: 'В производстве',
  shipped: 'Отгружен',
  delivered: 'Доставлен',
  accepted: 'Принят',
  closed: 'Закрыт',
  awaiting_internal_approval: 'Ждёт согласования',
  on_hold: 'На паузе',
  cancelled: 'Отменён',
  disputed: 'Спор',
};

/**
 * Чей сейчас ход — для строки доски консьержа (аудит F6).
 *
 * ВАЖНО: это «кого мы ЖДЁМ», а не «кто совершает переход». На `estimated`
 * переход в базе делает сотрудник, но ждём мы оплату клиента; на `rfq_sent`
 * ждём поставщиков, хотя следующий переход тоже за сотрудником. Не приводите
 * это к ORDER_TRANSITION_GRAPH — там другой вопрос.
 */
export const ORDER_TURN: Record<
  OrderState,
  { side: 'qajet' | 'buyer' | 'supplier'; label: string }
> = {
  draft: { side: 'qajet', label: 'QAJET · оценить' },
  estimated: { side: 'buyer', label: 'Клиент · оплатить счёт' },
  prepaid: { side: 'qajet', label: 'QAJET · разослать RFQ' },
  rfq_sent: { side: 'supplier', label: 'Поставщики · ждём КП' },
  quotes_received: { side: 'qajet', label: 'QAJET · собрать план' },
  plan_proposed: { side: 'buyer', label: 'Клиент · утвердить план' },
  awaiting_internal_approval: { side: 'buyer', label: 'Клиент · внутреннее согласование' },
  plan_approved: { side: 'qajet', label: 'QAJET · оплатить поставщиков' },
  suppliers_paid: { side: 'qajet', label: 'QAJET · запустить производство' },
  in_production: { side: 'supplier', label: 'Поставщики · производство' },
  shipped: { side: 'supplier', label: 'Поставщик · подтвердить доставку' },
  delivered: { side: 'buyer', label: 'Клиент · принять заказ' },
  accepted: { side: 'buyer', label: 'Клиент · закрыть заказ' },
  closed: { side: 'qajet', label: 'Закрыт' },
  cancelled: { side: 'qajet', label: 'Отменён' },
  on_hold: { side: 'qajet', label: 'QAJET · снять паузу' },
  disputed: { side: 'qajet', label: 'QAJET · разрешить спор' },
};

export const ORDER_STATE_TONE: Record<OrderState, StampTone> = {
  draft: 'neutral',
  estimated: 'progress',
  prepaid: 'progress',
  rfq_sent: 'progress',
  quotes_received: 'pending',
  plan_proposed: 'pending',
  plan_approved: 'progress',
  suppliers_paid: 'progress',
  in_production: 'progress',
  shipped: 'done',
  delivered: 'done',
  accepted: 'success',
  closed: 'success',
  awaiting_internal_approval: 'pending',
  on_hold: 'neutral',
  cancelled: 'neutral',
  disputed: 'signal',
};

/**
 * Стадии, на которых разрешена правка позиций заявки (просмотр/split/merge/
 * коррекция категории — волна 1, шаги 2-3-6-7-8). После rfq_sent
 * quote_lines/plan_lines уже могут ссылаться на request_items с
 * onDelete:'restrict' — split/merge стал бы небезопасен, поэтому единое
 * окно редактирования для всех этих действий, не разное для каждого.
 */
export const ITEMS_EDITABLE_STATES: readonly OrderState[] = ['draft', 'estimated', 'prepaid'];

/**
 * Стадии, на которых консьерж может править комиссию по позиции плана
 * (задача «комиссия платформы» — диапазон движка на строку, agents.md §7). После
 * `plan_approved` заморожено — правило 8: «изменение процента задним
 * числом невозможно», покупатель уже утвердил цену.
 */
export const PLAN_EDITABLE_STATES: readonly OrderState[] = [
  'plan_proposed',
  'awaiting_internal_approval',
];

/** Порядок приоритета для доски консьержа — что горит, всплывает наверх. */
export const ORDER_STATE_PRIORITY: Record<OrderState, number> = {
  disputed: 0,
  quotes_received: 1,
  plan_proposed: 2,
  awaiting_internal_approval: 3,
  on_hold: 4,
  rfq_sent: 5,
  estimated: 6,
  draft: 7,
  prepaid: 8,
  plan_approved: 9,
  suppliers_paid: 10,
  in_production: 11,
  shipped: 12,
  delivered: 13,
  accepted: 14,
  closed: 15,
  cancelled: 16,
};

/**
 * Подписи видов плана — qajet-master-spec.md §8D. Общий источник для
 * карточки заказа покупателя и выбора альтернатив: раньше та же таблица
 * была продублирована дословно в двух компонентах.
 */
export const PLAN_LABEL: Record<string, string> = {
  recommended: 'Рекомендованный',
  cheaper: 'Дешевле',
  more_slack: 'С запасом по сроку',
};
