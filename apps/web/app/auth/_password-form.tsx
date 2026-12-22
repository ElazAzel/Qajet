'use client';

import { Button } from '@qajet/ui/primitives';
import { useActionState } from 'react';
import { setPassword } from './actions';

export function PasswordForm({ next }: { next?: string }) {
  const [error, formAction, pending] = useActionState(setPassword, null);
  return (
    <form action={formAction} className="mt-6 flex flex-col gap-3">
      <input type="hidden" name="next" value={next ?? '/'} />
      <label className="text-fine text-muted">
        Новый пароль
        <input
          type="password"
          name="password"
          minLength={8}
          required
          autoComplete="new-password"
          className="field mt-1 w-full"
        />
      </label>
      <label className="text-fine text-muted">
        Повторите пароль
        <input
          type="password"
          name="confirmation"
          minLength={8}
          required
          autoComplete="new-password"
          className="field mt-1 w-full"
        />
      </label>
      {error && (
        <p role="alert" className="text-fine text-signal">
          {error}
        </p>
      )}
      <Button type="submit" variant="primary" loading={pending}>
        {pending ? 'Сохраняю…' : 'Сохранить пароль'}
      </Button>
    </form>
  );
}
