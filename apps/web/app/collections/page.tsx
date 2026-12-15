import { Wordmark } from '@qajet/ui/brand';
import type { Metadata } from 'next';
import { PublicHeader } from '../_landing/header';
import { PROGRAMS } from '../lib/program-brief';
import { BriefBuilder } from './_brief-builder';

export const metadata: Metadata = {
  title: 'Собрать закупку мерча и корпоративных наборов',
  description:
    'Подготовьте закупку под число получателей, бюджет и дату. Welcome-наборы, мерч для мероприятий и подарки команде с сопровождением QAJET.',
};
export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ program?: string }>;
}) {
  const requested = (await searchParams).program;
  const program = PROGRAMS.find((p) => p.id === requested) ?? PROGRAMS[0];
  return (
    <div className="min-h-screen bg-white text-ink">
      <PublicHeader />
      <main className="mx-auto max-w-6xl px-5 pt-10 pb-20 sm:px-8 sm:pt-10">
        <h1 className="text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">
          Соберите закупку под вашу задачу
        </h1>
        <p className="mt-3 max-w-2xl text-base text-muted">
          Выберите повод и тираж. Состав обновится сразу. Бюджет можно указать на человека или сразу
          на всю закупку.
        </p>
        <BriefBuilder initialProgram={program.id} />
      </main>
      <footer className="border-rule border-t px-5 py-6 text-center text-fine text-muted">
        <span className="inline-block align-middle">
          <Wordmark width={84} />
        </span>{' '}
        · Внешний отдел закупок для бизнеса
      </footer>
    </div>
  );
}
