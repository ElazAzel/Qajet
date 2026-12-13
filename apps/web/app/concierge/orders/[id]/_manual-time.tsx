'use client';

import { useRef, useState } from 'react';
import { recordManualTime } from '../../../lib/actions/time-actions';

export function ManualTime({ orderId }: { orderId: string }) {
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const entry = useRef<{ id: string; minutes: number } | null>(null);
  return (
    <details className="mb-4 text-sm text-muted">
      <summary className="cursor-pointer">Добавить время вне системы</summary>
      <form
        className="mt-2 flex flex-wrap items-center gap-2"
        onSubmit={async (event) => {
          event.preventDefault();
          if (saving) return;
          const form = event.currentTarget;
          const minutes = Number(new FormData(form).get('minutes'));
          if (!entry.current || entry.current.minutes !== minutes)
            entry.current = { id: crypto.randomUUID(), minutes };
          setSaving(true);
          try {
            const result = await recordManualTime(orderId, entry.current.id, minutes);
            setStatus(result.ok ? 'Время добавлено' : 'Не удалось сохранить время');
            if (result.ok) {
              entry.current = null;
              form.reset();
            }
          } catch {
            setStatus('Нет связи. Повторите сохранение.');
          } finally {
            setSaving(false);
          }
        }}
      >
        <label>
          Минуты{' '}
          <input
            name="minutes"
            type="number"
            required
            min={1}
            max={480}
            disabled={saving}
            className="w-24 rounded border border-rule bg-surface p-2"
          />
        </label>
        <button
          type="submit"
          disabled={saving}
          className="rounded bg-purple px-3 py-2 text-white disabled:opacity-50"
        >
          {saving ? 'Сохраняем…' : 'Добавить'}
        </button>
        <p role="status">{status}</p>
      </form>
    </details>
  );
}
