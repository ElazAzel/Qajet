'use client';

import { Wordmark } from '@qajet/ui/brand';
import { Button } from '@qajet/ui/primitives';
import Link from 'next/link';
import { useActionState, useEffect, useState } from 'react';
import {
  PROGRAM_BRIEF_STORAGE_KEY,
  parseProgramBrief,
  programBriefQuery,
} from '../lib/program-brief';
import { quickSignIn, signIn } from './actions';

const DEMO_ACCOUNTS = [
  { email: 'buyer@demo.qajet.kz', label: 'Покупатель' },
  { email: 'supplier@demo.qajet.kz', label: 'Поставщик' },
  { email: 'concierge@demo.qajet.kz', label: 'Консьерж' },
  { email: 'admin@demo.qajet.kz', label: 'Админ' },
] as const;

export function LoginForm({
  resumeProgramBrief = false,
  linkExpired = false,
}: {
  resumeProgramBrief?: boolean;
  linkExpired?: boolean;
}) {
  const [error, formAction, isPending] = useActionState(signIn, null);
  const [brief, setBrief] = useState<string | null>(null);
  useEffect(() => {
    if (!resumeProgramBrief) return;
    try {
      const stored = parseProgramBrief(sessionStorage.getItem(PROGRAM_BRIEF_STORAGE_KEY));
      if (stored) setBrief(programBriefQuery(stored));
    } catch {
      /* An unavailable browser store does not prevent sign-in. */
    }
  }, [resumeProgramBrief]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-4 py-8">
      <section className="w-full max-w-sm rounded-card border border-rule bg-surface p-6 sm:p-8">
        <Link href="/" aria-label="QAJET, главная" className="inline-flex min-h-11 items-center">
          <Wordmark width={139} />
        </Link>
        <h1 className="mt-6 text-2xl font-bold tracking-tight">Вход в кабинет</h1>
        {brief && (
          <p className="mt-3 text-fine text-purple">
            После входа откроется подготовленная заявка. Перед отправкой вы проверите её состав.
          </p>
        )}

        {linkExpired && (
          <p role="alert" className="mt-3 text-fine text-signal">
            Ссылка уже использована или устарела. Если пароль задан, войдите. Если нет, нажмите
            «Забыли пароль?» или попросите новое приглашение.
          </p>
        )}

        <form action={formAction} className="mt-6 space-y-4">
          {brief && <input type="hidden" name="brief" value={brief} />}
          <label className="block">
            <span className="text-sm font-medium">Email</span>
            <input
              type="email"
              name="email"
              autoComplete="username"
              required
              placeholder="name@company.kz"
              className="field mt-1 w-full"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Пароль</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              placeholder="••••••••"
              className="field mt-1 w-full"
            />
          </label>

          {error ? (
            <p role="alert" className="text-fine text-signal">
              {error}
            </p>
          ) : null}

          <Button variant="primary" type="submit" loading={isPending} className="w-full">
            {isPending ? 'Входим…' : 'Войти'}
          </Button>
        </form>

        <Link
          href="/auth/recover"
          className="mt-2 flex min-h-11 items-center justify-center text-sm font-semibold text-purple"
        >
          Забыли пароль?
        </Link>

        {process.env.NODE_ENV !== 'production' && (
          <div className="mt-6 border-t border-rule pt-4">
            <p className="text-micro text-muted">Быстрый вход демо-аккаунтами (только dev):</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((account) => (
                <form key={account.email} action={quickSignIn.bind(null, account.email)}>
                  <button
                    type="submit"
                    className="w-full rounded-control border border-rule px-3 py-1.5 text-fine hover:bg-page"
                  >
                    {account.label}
                  </button>
                </form>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
