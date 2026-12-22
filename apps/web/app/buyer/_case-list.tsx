'use client';

import { Reveal, Stamp } from '@qajet/ui/motion';
import { buttonClass, Card } from '@qajet/ui/primitives';
import { Search, X } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState } from 'react';
import type { BuyerCaseSummary } from '../lib/buyer-case';
import { hrefForAction, isBuyerTurn, waitingOnLabel } from '../lib/buyer-stage';
import { formatDate, NUMERIC_DATE } from '../lib/dates';

export function CaseList({ cases }: { cases: BuyerCaseSummary[] }) {
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const normalized = query.trim().toLowerCase();
  const matches = normalized
    ? cases.filter(({ title, description }) =>
        [title, description.label, description.nextAction?.label].some((text) =>
          text?.toLowerCase().includes(normalized),
        ),
      )
    : cases;
  const waiting = matches.filter((item) => isBuyerTurn(item.description));
  const rest = matches.filter((item) => !isBuyerTurn(item.description));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={17}
            className="pointer-events-none absolute left-3 top-3.5 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Найти закупку"
            placeholder="Название, этап или действие"
            ref={input}
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="field w-full pl-10 pr-11 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              aria-label="Очистить поиск"
              className="absolute right-0 top-0 grid size-11 place-items-center text-muted hover:text-purple"
              onClick={() => {
                setQuery('');
                input.current?.focus();
              }}
            >
              <X size={17} aria-hidden="true" />
            </button>
          )}
        </div>
        <p className="flex flex-wrap gap-x-4 text-fine text-muted">
          <Link
            href="/buyer/reorder"
            className="inline-flex min-h-11 items-center font-semibold text-purple hover:underline"
          >
            Повторить прошлый заказ
          </Link>

          <Link
            href="/buyer/analytics"
            className="inline-flex min-h-11 items-center font-semibold text-purple hover:underline"
          >
            Аналитика закупок
          </Link>
        </p>
      </div>
      <p role="status" className={matches.length ? 'sr-only' : 'py-6 text-center font-semibold'}>
        {matches.length === 0
          ? 'Закупки не найдены'
          : normalized
            ? `Найдено закупок — ${matches.length}`
            : ''}
      </p>
      {waiting.length > 0 && (
        <Reveal>
          <Card>
            <section aria-labelledby="buyer-waiting">
              <h2 id="buyer-waiting" className="text-lg font-bold text-ink">
                Ждут вашего решения
              </h2>
              <div className="mt-3 flex flex-col">
                {waiting.map((item, index) => (
                  <WaitingRow key={item.requestId} item={item} primary={index === 0} />
                ))}
              </div>
            </section>
          </Card>
        </Reveal>
      )}

      {rest.length > 0 && (
        <Reveal from="up">
          <Card>
            <h2 className="text-lg font-bold text-ink">
              {waiting.length > 0 ? 'Остальные закупки' : 'Все закупки'}
            </h2>
            <ul className="mt-3 flex flex-col">
              {rest.map((item) => (
                <CaseRow key={item.requestId} item={item} />
              ))}
            </ul>
          </Card>
        </Reveal>
      )}
    </>
  );
}

/** Первая строка - самый срочный шаг (список уже отсортирован), её кнопка главная. */
function WaitingRow({ item, primary }: { item: BuyerCaseSummary; primary: boolean }) {
  const { description } = item;
  const action = description.nextAction;
  return (
    <div className="flex flex-col gap-2 border-t border-rule py-3 first:border-t-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <Link
          href={`/buyer/requests/${item.requestId}`}
          className="block [overflow-wrap:anywhere] text-sm font-semibold text-ink hover:text-purple"
        >
          {item.title}
        </Link>
        <p className="mt-0.5 text-fine text-muted">{description.headline}</p>
        <p className="mt-1 text-fine text-muted">
          Обновлено {formatDate(item.updatedAt, NUMERIC_DATE)}
          {item.expectedAt && ` · срок ${formatDate(item.expectedAt, NUMERIC_DATE)}`}
        </p>
      </div>
      {action ? (
        <Link
          href={hrefForAction(action.kind, { requestId: item.requestId, orderId: item.orderId })}
          className={`${buttonClass(primary ? 'primary' : 'secondary', 'sm')} shrink-0`}
        >
          {action.label}
        </Link>
      ) : (
        <Stamp tone={description.tone} className="w-fit shrink-0">
          {description.label}
        </Stamp>
      )}
    </div>
  );
}

function CaseRow({ item }: { item: BuyerCaseSummary }) {
  const { description } = item;
  const waiting = waitingOnLabel(description.waitingOn);
  return (
    <li className="border-t border-rule first:border-t-0">
      <Link
        href={`/buyer/requests/${item.requestId}`}
        className="-mx-2 flex flex-col gap-1 rounded-control px-2 py-3 hover:bg-page sm:flex-row sm:items-center sm:gap-4"
      >
        <div className="min-w-0 flex-1">
          <p className="[overflow-wrap:anywhere] text-sm font-semibold text-ink">{item.title}</p>
          <p className="mt-0.5 text-fine text-muted">
            {waiting ? `Ход за: ${waiting}` : description.headline}
            {item.expectedAt ? ` · к ${formatDate(item.expectedAt, NUMERIC_DATE)}` : ''}
          </p>
        </div>
        <Stamp tone={description.tone} className="w-fit shrink-0">
          {description.label}
        </Stamp>
      </Link>
    </li>
  );
}
