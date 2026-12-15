import { Wordmark } from '@qajet/ui/brand';
import Link from 'next/link';
import { AccessLayout } from '../../_components/access-layout';
import { PasswordForm } from '../_password-form';
import { RecoveryRequestForm } from '../_recovery-form';

export const dynamic = 'force-dynamic';

export default async function RecoveryPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; next?: string }>;
}) {
  const { mode, next } = await searchParams;
  const resetMode = mode === 'reset';
  return (
    <AccessLayout>
      <main className="flex min-h-screen items-center justify-center bg-page px-6">
        <section className="w-full max-w-sm rounded-card border border-rule bg-surface p-6">
          <Link href="/" aria-label="QAJET — главная" className="inline-flex min-h-11 items-center">
            <Wordmark width={112} />
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold text-ink">
            {resetMode ? 'Новый пароль' : 'Восстановление доступа'}
          </h1>
          <p className="mt-2 text-fine text-muted">
            {resetMode
              ? 'Придумайте новый пароль для рабочего кабинета.'
              : 'Укажите рабочий email — мы отправим одноразовую ссылку.'}
          </p>
          {resetMode ? <PasswordForm next={next ?? '/'} /> : <RecoveryRequestForm />}
          <Link
            href="/login"
            className="mt-4 block text-center text-fine font-semibold text-purple"
          >
            Вернуться ко входу
          </Link>
        </section>
      </main>
    </AccessLayout>
  );
}
