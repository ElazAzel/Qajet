import 'server-only';
import type { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { type ActionResult, actionFailure } from './action-result';
import { siteUrl } from './site-url';

/**
 * Приглашение в кабинет. Ссылку собираем сами, а не берём готовую у Supabase:
 *  - его стандартное письмо приглашения возвращает сессию во фрагменте `#`,
 *    который сервер не видит, и человек оставался без кабинета;
 *  - письмо уходит через нашу очередь, поэтому настраивать вторую почту внутри
 *    Supabase не нужно, а ссылку можно показать админу, если почта не дошла.
 *
 * Ссылка ведёт на страницу с кнопкой (`/auth/invite`), а не сразу в Auth:
 * почтовые фильтры и предпросмотр WhatsApp открывают ссылки сами и гасили бы
 * одноразовый токен раньше человека.
 */

type AdminClient = ReturnType<typeof createSupabaseAdminClient>;
export type InvitationType = 'invite' | 'recovery';

/** Политики outbox (0060) показывают записи этого вида только админу: в них ссылка входа. */
const INVITATION_KIND = 'company_owner_invite';

export async function createInvitationLink(
  service: AdminClient,
  type: InvitationType,
  email: string,
  data?: Record<string, unknown>,
): Promise<{ userId: string | null; link: string | null; error: unknown }> {
  const { data: generated, error } = await service.auth.admin.generateLink(
    type === 'invite' && data
      ? { type, email, options: { data } }
      : // Тип объединения в supabase-js не сужается по переменной.
        ({ type, email } as { type: 'recovery'; email: string }),
  );
  const token = generated?.properties?.hashed_token;
  if (error || !generated.user || !token) return { userId: null, link: null, error };
  return {
    userId: generated.user.id,
    link: `${siteUrl()}/auth/invite?token_hash=${encodeURIComponent(token)}&type=${type}`,
    error: null,
  };
}

/**
 * Email уже подключённой учётной записи отклоняем до Auth: для неё
 * generateLink вернул бы существующего человека, и откат удалил бы его.
 * Поэтому и сбой самой проверки останавливает приглашение.
 */
export async function refuseTakenEmail(
  service: AdminClient,
  operation: string,
  email: string,
): Promise<ActionResult | null> {
  const { data, error } = await service
    .from('users')
    .select('id')
    .eq('email', email.toLowerCase())
    .maybeSingle();
  if (error) return actionFailure(operation, error, 'Не удалось проверить email');
  if (!data) return null;
  return {
    ok: false,
    code: 'conflict',
    error: 'Этот email уже подключён к QAJET. Укажите другой адрес.',
  };
}

export async function queueInvitationEmail(
  service: AdminClient,
  input: { userId: string; email: string; companyName?: string | undefined; link: string },
): Promise<unknown> {
  const { error } = await service.from('outbox').insert({
    kind: INVITATION_KIND,
    recipient: input.email,
    subject: `QAJET: приглашение в ${input.companyName ?? 'рабочий кабинет'}`,
    body: `Откройте одноразовую ссылку и установите пароль: ${input.link}`,
    payload: { userId: input.userId, actionLink: input.link },
    status: 'pending',
  });
  return error;
}
