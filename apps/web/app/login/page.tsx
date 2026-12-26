import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { AccessLayout } from '../_components/access-layout';
import { programRequestUrl } from '../lib/program-brief';
import { LoginForm } from './login-form';
import { redirectPathFor } from './role-path';

/**
 * Вход в QAJET | Supabase Auth (agents.md §5, §13).
 *
 * Страница обязана рендериться динамически (per-request), а не статически:
 * на статически пререндеренной странице Next.js навсегда шлёт поля формы
 * с `action`-Server Action в SSR-разметке как `disabled` - они становятся
 * интерактивными только после гидратации клиента (защита от отправки формы
 * до того, как JS-ссылка на действие привяжется). На мобильной сети или при
 * малейшей заминке гидратации это выглядит как «поле не реагирует на тап».
 * При динамическом рендере Server Action привязывается на сервере под
 * конкретный запрос, и это ограничение не применяется вовсе.
 */
export const dynamic = 'force-dynamic';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ prepared?: string | string[]; auth_error?: string | string[] }>;
}) {
  const params = await searchParams;
  const prepared = params.prepared === 'program';
  if (
    prepared &&
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    const client = await createSupabaseServerClient();
    const { data } = await client.auth.getUser();
    if (data.user && (await redirectPathFor(client, data.user.id)) === '/buyer') {
      redirect(programRequestUrl());
    }
  }
  return (
    <AccessLayout>
      <LoginForm resumeProgramBrief={prepared} linkExpired={params.auth_error === '1'} />
    </AccessLayout>
  );
}
