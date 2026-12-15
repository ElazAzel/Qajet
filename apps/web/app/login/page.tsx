import { AccessLayout } from '../_components/access-layout';
import { LoginForm } from './login-form';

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
  searchParams: Promise<{ prepared?: string | string[] }>;
}) {
  return (
    <AccessLayout>
      <LoginForm resumeProgramBrief={(await searchParams).prepared === 'program'} />
    </AccessLayout>
  );
}
