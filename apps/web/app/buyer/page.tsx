import { Reveal } from '@qajet/ui/motion';
import { buttonClass, Card } from '@qajet/ui/primitives';
import { FilePlus } from 'lucide-react';
import Link from 'next/link';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { Visual } from '../_components/visual';
import { loadBuyerCases } from '../lib/buyer-case';
import { summaryLine } from '../lib/buyer-home';
import { isBuyerTurn } from '../lib/buyer-stage';
import { requireActor } from '../lib/current-user';
import { CaseList } from './_case-list';

/**
 * Главная покупателя - список закупок. Заявка попадает сюда сразу после
 * отправки формы, а не тогда, когда консьерж заведёт заказ. Наверху те
 * закупки, где сейчас ход покупателя: он видит, что от него ждут, не
 * открывая каждую.
 */

export default async function BuyerHome() {
  const user = await requireActor('buyer');
  const supabase = await createSupabaseServerClient();
  const cases = await loadBuyerCases(supabase, user.role === 'owner');
  const waiting = cases.filter((c) => isBuyerTurn(c.description));

  return (
    <div className="flex flex-col gap-3 sm:gap-5">
      {/* Рабочий экран, а не витрина: заголовок, что ждёт покупателя, и одна
          кнопка новой заявки. Список решений должен попадать в первый экран. */}
      <Reveal from="up">
        <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">Закупки</h1>
            <p className="mt-1 text-sm text-muted">{summaryLine(waiting.length, cases.length)}</p>
          </div>
          {cases.length > 0 && (
            <Link
              href="/buyer/requests/new"
              className={buttonClass(waiting.length > 0 ? 'secondary' : 'primary')}
            >
              <FilePlus size={16} aria-hidden="true" />
              Новая заявка
            </Link>
          )}
        </header>
      </Reveal>

      {cases.length === 0 ? (
        <Reveal>
          <Card className="flex flex-col items-start gap-3 py-8">
            <Visual asset="8/orders" sizes="140px" className="w-[140px] max-w-full" />
            <h2 className="text-lg font-bold text-ink">Закупок пока нет</h2>
            <p className="max-w-md text-sm text-muted">
              Опишите задачу. Консьерж оценит стоимость, соберёт предложения исполнителей и проведёт
              заказ до закрывающих документов.
            </p>
            <Link href="/buyer/requests/new" className={buttonClass('primary')}>
              <FilePlus size={16} aria-hidden="true" />
              Создать заявку
            </Link>
          </Card>
        </Reveal>
      ) : (
        <CaseList cases={cases} />
      )}
    </div>
  );
}
