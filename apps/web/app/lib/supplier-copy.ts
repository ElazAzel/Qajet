import { formatDate } from './dates';
import { pluralizeRu } from './pluralize';

/** Строка под приветствием поставщика со склонением обеих частей. */
export function supplierSummary(rfqs: number, orders: number): string {
  if (rfqs === 0 && orders === 0) return 'Новых запросов и заказов в работе нет.';
  const r = `${rfqs} ${pluralizeRu(rfqs, 'новый запрос', 'новых запроса', 'новых запросов')}`;
  const o = `${orders} ${pluralizeRu(orders, 'заказ', 'заказа', 'заказов')} в работе`;
  return `${r} и ${o}.`;
}

export type RespondUrgency = 'overdue' | 'soon' | 'calm';

const SOON_MS = 48 * 60 * 60 * 1000;

/**
 * Красный цвет сигналит, только когда он что-то значит: срок прошёл или до него
 * 48 часов и меньше. Если красные все строки, красный не значит ничего.
 */
export function respondUrgency(respondBy: string | null, now: Date = new Date()): RespondUrgency {
  if (!respondBy) return 'calm';
  const due = new Date(respondBy).getTime();
  if (Number.isNaN(due)) return 'calm';
  const left = due - now.getTime();
  if (left < 0) return 'overdue';
  return left <= SOON_MS ? 'soon' : 'calm';
}

/** Срок заказа в списке поставщика: словами, без «ETA —» до назначения плана. */
export function etaLine(etaDate: string | null): string {
  return etaDate
    ? `Срок ${formatDate(etaDate, { day: 'numeric', month: 'long' })}`
    : 'Срок ещё не назначен';
}
