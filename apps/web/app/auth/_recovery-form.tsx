'use client';

import { Button } from '@qajet/ui/primitives';
import { useActionState } from 'react';
import { requestPasswordReset } from './actions';

export function RecoveryRequestForm() {
  const [error, formAction, pending] = useActionState(requestPasswordReset, null);
  return (
    <form action={formAction} className="mt-6 flex flex-col gap-3">
      <label className="text-fine text-muted">
        Рабочий email
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          className="field mt-1 w-full"
        />
      </label>
      {error ? (
        <p role="alert" className="text-fine text-signal">
          {error}
        </p>
      ) : (
        <p className="text-fine text-muted">Если адрес зарегистрирован, на него придёт письмо.</p>
      )}
      <Button type="submit" variant="primary" loading={pending}>
        {pending ? 'Отправляю…' : 'Отправить ссылку'}
      </Button>
    </form>
  );
}
