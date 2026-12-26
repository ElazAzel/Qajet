'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { authErrorText } from '../lib/action-result';
import { validatePasswordPolicy } from '../lib/auth/password-policy';
import { safeAuthPath } from '../lib/safe-auth-path';
import { redirectPathFor } from '../login/role-path';

export async function requestPasswordReset(
  _previous: string | null,
  formData: FormData,
): Promise<string | null> {
  const email = String(formData.get('email') ?? '')
    .trim()
    .toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Введите корректный email.';

  const requestHeaders = await headers();
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ??
    requestHeaders.get('origin') ??
    'http://localhost:3000';
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/confirm?next=${encodeURIComponent('/auth/recover?mode=reset')}`,
  });

  // Не раскрываем существование аккаунта. Ошибка инфраструктуры всё равно
  // показывается человеку, чтобы команда могла исправить SMTP/allow-list.
  if (error) return authErrorText('auth.requestPasswordReset', error);
  return null;
}

/**
 * Приём приглашения по кнопке. Токен одноразовый и тратится только здесь, в
 * POST: предпросмотр ссылки в мессенджере или почтовый фильтр его не погасит.
 */
export async function acceptInvitation(formData: FormData): Promise<void> {
  const tokenHash = String(formData.get('token_hash') ?? '');
  const type = formData.get('type');
  if (!tokenHash || (type !== 'invite' && type !== 'recovery')) redirect('/login?auth_error=1');

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
  redirect(error ? '/login?auth_error=1' : '/auth/set-password');
}

export async function setPassword(
  _previous: string | null,
  formData: FormData,
): Promise<string | null> {
  const password = String(formData.get('password') ?? '');
  const confirmation = String(formData.get('confirmation') ?? '');
  const validationError = await validatePasswordPolicy(password, confirmation);
  if (validationError) return validationError;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return 'Ссылка устарела. Запросите новое приглашение или восстановление пароля.';

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return authErrorText('auth.setPassword', error);

  const next = safeAuthPath(formData.get('next'), '/');
  redirect(next === '/' ? ((await redirectPathFor(supabase, user.id)) ?? '/') : next);
}

export async function finishRecovery(
  _previous: string | null,
  formData: FormData,
): Promise<string | null> {
  return setPassword(_previous, formData);
}
