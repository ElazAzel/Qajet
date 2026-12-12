'use client';

import { type KeyboardEvent, useId, useRef, useState } from 'react';

/**
 * Путь каждой роли в реальном интерфейсе: покупатель, консьерж QAJET, поставщик.
 * Записано на демо-данных, без звука.
 *
 * Вкладки по образцу WAI-ARIA: стрелки переключают роль, Home/End — крайние.
 * Видео не грузится до нажатия (`preload="none"`) и само не играет: три ролика
 * не должны тормозить посадочную, а человек сам решает, что смотреть.
 */

const ROLES = [
  {
    id: 'buyer',
    label: 'Покупатель',
    caption: 'HR или маркетинг: заявка обычным текстом, статус и подтверждение плана.',
  },
  {
    id: 'concierge',
    label: 'Консьерж QAJET',
    caption: 'Оператор закупок: доска заказов, чей ход, следующий шаг и учёт времени.',
  },
  {
    id: 'supplier',
    label: 'Поставщик',
    caption: 'Получает запрос, отвечает ценой и сроком. Чужих цен не видит.',
  },
] as const;

export function RoleVideos() {
  const [active, setActive] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const base = useId();
  const role = ROLES[active] ?? ROLES[0];

  function select(index: number) {
    const next = (index + ROLES.length) % ROLES.length;
    setActive(next);
    tabs.current[next]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const moves: Record<string, number> = {
      ArrowRight: active + 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: ROLES.length - 1,
    };
    const target = moves[event.key];
    if (target === undefined) return;
    event.preventDefault();
    select(target);
  }

  return (
    <div className="mt-8">
      <div
        role="tablist"
        aria-label="Роль"
        className="flex w-full gap-1 rounded-control border border-rule bg-surface p-1 sm:inline-flex sm:w-auto"
      >
        {ROLES.map((item, index) => {
          const selected = index === active;
          return (
            <button
              key={item.id}
              ref={(node) => {
                tabs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`${base}-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`${base}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={onKeyDown}
              className={
                selected
                  ? 'flex-1 whitespace-nowrap rounded-control bg-ink px-2 py-2 text-fine font-semibold text-white sm:flex-none sm:px-4 sm:text-sm'
                  : 'flex-1 whitespace-nowrap rounded-control px-2 py-2 text-fine font-semibold text-muted hover:bg-page hover:text-ink sm:flex-none sm:px-4 sm:text-sm'
              }
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id={`${base}-panel`}
        aria-labelledby={`${base}-tab-${role.id}`}
        className="mt-5 overflow-hidden rounded-hero border border-rule bg-surface shadow-xl shadow-ink/10"
      >
        {/* key: смена роли пересоздаёт <video>, иначе браузер оставит старый источник. */}
        <video
          key={role.id}
          muted
          playsInline
          controls
          preload="none"
          poster={`/landing/roles/qajet-role-${role.id}-poster.webp`}
          width={1280}
          height={800}
          className="block aspect-[8/5] h-auto w-full bg-page"
        >
          <source src={`/landing/roles/qajet-role-${role.id}.mp4`} type="video/mp4" />
        </video>
        <p className="border-t border-rule px-4 py-3 text-fine text-muted">
          {role.caption} Демо-данные, не реальный клиент.
        </p>
      </div>
    </div>
  );
}
