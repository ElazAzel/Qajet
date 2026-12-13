'use client';

import { useActionState } from 'react';
import { Button, Card } from '@qajet/ui/primitives';
import { saveSettings } from './actions';
import { SETTINGS_FIELDS, type SettingsState, type SettingsValues } from './fields';

export function SettingsForm({ values }: { values: SettingsValues }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveSettings, { ok: false, message: '', values });
  return (
    <form action={action} className="flex max-w-3xl flex-col gap-5">
      <Card>
        <fieldset disabled={pending} className="flex min-w-0 flex-col gap-6">
          <legend className="mb-5 text-base font-semibold">Экономика и подбор поставщиков</legend>
          {SETTINGS_FIELDS.map((field) => (
            <div key={field.key}>
              <label htmlFor={field.key} className="block text-sm font-semibold">{field.label}</label>
              <p id={`${field.key}-hint`} className="mt-1 text-fine text-muted">{field.hint}</p>
              <input id={field.key} name={field.key} type="number" required min={field.min} max={field.max} step={field.step}
                defaultValue={state.values?.[field.key] ?? values[field.key]}
                aria-describedby={`${field.key}-hint${state.errors?.[field.key] ? ` ${field.key}-error` : ''}`}
                aria-invalid={Boolean(state.errors?.[field.key])}
                className="mt-2 w-full rounded-control border border-rule bg-surface px-3 py-2 text-ink tabular-nums focus-visible:outline-2 focus-visible:outline-purple sm:max-w-64" />
              {values[field.key] === '' && <p className="mt-1 text-fine text-muted">Значение ещё не задано в базе.</p>}
              {state.errors?.[field.key] && <p id={`${field.key}-error`} className="mt-1 text-fine text-signal">{state.errors[field.key]}</p>}
            </div>
          ))}
        </fieldset>
      </Card>
      <div aria-live="polite" role="status" className={state.ok ? 'text-sm text-ink' : 'text-sm text-signal'}>{state.message}</div>
      <Button type="submit" variant="primary" loading={pending} className="self-start">{pending ? 'Сохраняем…' : 'Сохранить настройки'}</Button>
    </form>
  );
}
