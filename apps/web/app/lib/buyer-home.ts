import { pluralizeRu } from './pluralize';

/** Строка под заголовком главной покупателя: сколько решений ждёт, без рекламных слов. */
export function summaryLine(waiting: number, total: number): string {
  if (total === 0) return 'Опишите задачу — консьерж проведёт закупку до документов.';
  if (waiting === 0) {
    return `${total} ${pluralizeRu(total, 'закупка', 'закупки', 'закупок')} в работе у QAJET — от вас сейчас ничего не нужно.`;
  }
  return `${waiting} ${pluralizeRu(waiting, 'закупка ждёт', 'закупки ждут', 'закупок ждут')} вашего решения.`;
}
