import { COMMISSION_MIN_PCT, COMMISSION_MAX_PCT } from '@qajet/engine/commission';

export const SETTINGS_FIELDS = [
  { key: 'commission_rate_pct', label: 'Комиссия по умолчанию, %', min: COMMISSION_MIN_PCT, max: COMMISSION_MAX_PCT, step: 'any', hint: 'От 21 до 24%. Применяется к новым расчётам по каждой позиции без доставки. Утверждённые планы сохраняют свою комиссию.' },
  { key: 'hourly_cost_kzt', label: 'Стоимость часа закупщика, ₸', min: 0, max: 1_000_000, step: 'any', hint: 'Стоимость активного часа для расчёта затрат на обслуживание. От 0 до 1 000 000 ₸.' },
  { key: 'rfq_batch_size_per_item', label: 'Поставщиков на позицию', min: 1, max: 100, step: '1', hint: 'От 1 до 100 поставщиков в новой рассылке RFQ на каждую позицию.' },
  { key: 'rfq_exploration_every_n', label: 'Каждый N-й слот — новому поставщику', min: 1, max: 100, step: '1', hint: 'Целое число от 1 до 100. Например, 4 выделяет каждый четвёртый слот поставщику с малой историей.' },
] as const;

export type SettingKey = (typeof SETTINGS_FIELDS)[number]['key'];
export type SettingsValues = Record<SettingKey, string>;
export type SettingsState = {
  ok: boolean;
  message: string;
  errors?: Partial<Record<SettingKey, string>>;
  values?: SettingsValues;
};

export function validateSettings(form: FormData) {
  const values = {} as SettingsValues;
  const errors: Partial<Record<SettingKey, string>> = {};
  const rows: { key: SettingKey; value: number }[] = [];
  for (const field of SETTINGS_FIELDS) {
    const raw = form.get(field.key);
    const value = typeof raw === 'string' ? raw.trim() : '';
    values[field.key] = value;
    const normalized = value.replace(',', '.');
    const number = Number(normalized);
    if (!/^\d+(?:\.\d+)?$/.test(normalized) || !Number.isFinite(number) || number < field.min || number > field.max || (field.step === '1' && !Number.isInteger(number)) || form.getAll(field.key).length !== 1) {
      errors[field.key] = `Введите ${field.step === '1' ? 'целое число' : 'число'} от ${field.min} до ${field.max}.`;
    } else {
      rows.push({ key: field.key, value: number });
    }
  }
  return { values, errors, rows, valid: Object.keys(errors).length === 0 };
}
