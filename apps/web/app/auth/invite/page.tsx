import { Wordmark } from '@qajet/ui/brand';
import { Button } from '@qajet/ui/primitives';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AccessLayout } from '../../_components/access-layout';
import { acceptInvitation } from '../actions';

export const dynamic = 'force-dynamic';

/** В адресе одноразовый токен: не отдаём его ни поиску, ни сторонним сайтам. */
export const metadata: Metadata = {
  title: 'Приглашение в QAJET',
  referrer: 'no-referrer',
  robots: { index: false, follow: false },
};

/**
 * Приглашение открывается страницей с кнопкой, а не сразу входом: WhatsApp и
 * почтовые фильтры загружают ссылку заранее, и обмен токена при загрузке
 * оставлял бы человека с уже использованной ссылкой.
 */
export default async function InvitePage({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string | string[]; type?: string | string[] }>;
}) {
  const { token_hash: tokenHash, type } = await searchParams;
  const recovery = type === 'recovery';
  return (
    <AccessLayout>
      <main className="flex min-h-screen items-center justify-center bg-page px-6">
        <section className="w-full max-w-sm rounded-card border border-rule bg-surface p-6">
          <Link href="/" aria-label="QAJET, главная" className="inline-flex min-h-11 items-center">
            <Wordmark width={112} />
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold text-ink">
            {recovery ? 'Новый пароль для QAJET' : 'Вас пригласили в QAJET'}
          </h1>
          <p className="mt-2 text-fine text-muted">
            Нажмите кнопку и придумайте пароль. После этого откроется ваш рабочий кабинет.
          </p>
          <form action={acceptInvitation} className="mt-6">
            <input
              type="hidden"
              name="token_hash"
              value={typeof tokenHash === 'string' ? tokenHash : ''}
            />
            <input type="hidden" name="type" value={typeof type === 'string' ? type : ''} />
            <Button type="submit" variant="primary" className="w-full">
              {recovery ? 'Продолжить' : 'Принять приглашение'}
            </Button>
          </form>
        </section>
      </main>
    </AccessLayout>
  );
}
