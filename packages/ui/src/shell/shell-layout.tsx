'use client';

import { Bell, MoreHorizontal, Search } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Wordmark } from '../brand';
import { cn } from '../lib/cn';
import { CommandPalette, type CommandPaletteItem } from './command-palette';

/**
 * Общая оболочка ролей - §12: сайдбар 240px + хедер 80px одинаковы для
 * всех четырёх ролей. Светлый сайдбар с фиолетовым активным пунктом -
 * для покупателя/поставщика/консьержа; тёмный сайдбар с лаймовым активным
 * пунктом - только у админа (`tone="dark"`), это единственное место, где
 * лайм заливает интерактивный элемент, а не просто акцентирует тёмный фон.
 * Мобильная раскладка - нижние табы теми же пунктами навигации, а не
 * отдельный компонент: одна оболочка, два физических размера.
 *
 * Активный пункт считается от реального `usePathname()`, а не от статичного
 * флага, который layout.tsx выставлял бы вручную и который в подстраницах
 * (/buyer/team, /concierge/exceptions и т.п.) устаревал бы молча.
 */

export interface ShellNavItem {
  key: string;
  label: string;
  /** Подпись в нижних табах телефона, если полная не помещается в 60px. */
  shortLabel?: string;
  href: string;
  icon: ReactNode;
  /** Ручной оверрайд - обычно не нужен, активность считается от pathname. */
  active?: boolean;
  badge?: number;
}

/**
 * Сколько пунктов помещается в нижние табы на 375px: по 60px на пункт. Больше -
 * последние уходят в «Ещё», а не за край экрана (аудит F12: у админа 8 пунктов,
 * «Параметры» и «Исходящие» были не видны).
 */
const MAX_MOBILE_TABS = 6;

function subscribeToHash(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

function currentSection(path: string, hash: string) {
  if (path === '/supplier' && hash === '#orders') return '/supplier#orders';
  if (path.startsWith('/supplier/orders/')) return '/supplier#orders';
  if (path.startsWith('/supplier/rfq/')) return '/supplier';
  if (/^\/buyer\/(orders|requests)\/[^/]+/.test(path) && path !== '/buyer/requests/new')
    return '/buyer';
  if (path.startsWith('/concierge/orders/')) return '/concierge';
  return path;
}

export interface ShellUser {
  name: string;
  meta: string;
}

export interface ShellSearch {
  placeholder: string;
  shortcut?: string;
}

export interface ShellLayoutProps {
  navItems: ShellNavItem[];
  children: ReactNode;
  user: ShellUser;
  tone?: 'light' | 'dark';
  brand?: ReactNode;
  /** Карточка внизу сайдбара - промо/апсейл, только на десктопе. */
  promo?: ReactNode;
  /** Подписи быстрого перехода по разделам. */
  search?: ShellSearch;
  /** Контент слева в хедере рядом с поиском - заголовок экрана и т.п. */
  headerTitle?: ReactNode;
}

export function ShellLayout({
  navItems,
  children,
  user,
  tone = 'light',
  brand,
  promo,
  search = { placeholder: 'Найти раздел', shortcut: 'Ctrl / ⌘ K' },
  headerTitle,
}: ShellLayoutProps) {
  const dark = tone === 'dark';
  const pathname = usePathname();
  const router = useRouter();
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash,
    () => '',
  );
  const section = currentSection(pathname, hash);
  const isActive = (item: ShellNavItem) =>
    item.active ??
    (section === item.href ||
      (item.href.split('/').length > 2 && section.startsWith(`${item.href}/`)));
  const ordersHref = navItems[0]?.href;
  const messagesHref = navItems.find((item) => item.key === 'messages')?.href;
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const hasMore = navItems.length > MAX_MOBILE_TABS;
  const mobileTabs = hasMore ? navItems.slice(0, MAX_MOBILE_TABS - 1) : navItems;
  const moreItems = hasMore ? navItems.slice(MAX_MOBILE_TABS - 1) : [];
  const moreActive = moreItems.some((item) => isActive(item));

  // Меню «Ещё» закрывается при переходе, по Escape (фокус возвращается на кнопку)
  // и по нажатию вне него.
  // biome-ignore lint/correctness/useExhaustiveDependencies: закрыть при смене адреса
  useEffect(() => {
    setMoreOpen(false);
    setPaletteOpen(false);
  }, [pathname, hash]);
  useEffect(() => {
    if (!moreOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setMoreOpen(false);
      moreButtonRef.current?.focus();
    }
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (moreMenuRef.current?.contains(target) || moreButtonRef.current?.contains(target)) return;
      setMoreOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [moreOpen]);

  // Палитра (⌘K) монтируется здесь, а не в каждой роли: компонент был
  // написан целиком, но не подключён нигде - ⌘K не работал, кнопка поиска
  // в хедере не имела обработчика, а нативная оболочка (apps/desktop)
  // слала глобальный хоткей `global-shortcut:command-palette` в пустоту.
  // Пункты - та же навигация роли: палитра обязана вести туда же, куда
  // ведёт сайдбар, а не заводить второй список маршрутов.
  const paletteItems: CommandPaletteItem[] = useMemo(
    () =>
      navItems.map((item) => ({
        key: item.key,
        label: item.label,

        group: 'Навигация',
        onSelect: () => {
          setPaletteOpen(false);
          if (item.href.includes('#')) window.location.assign(item.href);
          else router.push(item.href);
        },
      })),
    [navItems, router],
  );

  // `g o` - план §"Оболочка ПК": «g o к заказам». Первый пункт навигации
  // каждой роли и есть её экран заказов (buyer/supplier/concierge/admin -
  // структурно один и тот же корневой маршрут, agents.md §12), так что
  // хардкодить целевой путь по роли не нужно.
  useEffect(() => {
    let awaitingSecondKey = false;
    let resetTimer: ReturnType<typeof setTimeout> | undefined;

    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (event.key === 'g' && !awaitingSecondKey) {
        awaitingSecondKey = true;
        resetTimer = setTimeout(() => {
          awaitingSecondKey = false;
        }, 800);
        return;
      }
      if (event.key === 'o' && awaitingSecondKey && ordersHref) {
        awaitingSecondKey = false;
        clearTimeout(resetTimer);
        event.preventDefault();
        router.push(ordersHref);
        return;
      }
      awaitingSecondKey = false;
      clearTimeout(resetTimer);
    }

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      clearTimeout(resetTimer);
    };
  }, [ordersHref, router]);

  return (
    <div className="flex min-h-screen bg-page">
      <CommandPalette items={paletteItems} open={paletteOpen} onOpenChange={setPaletteOpen} />
      <aside
        className={cn(
          'sticky top-0 hidden h-dvh w-60 shrink-0 flex-col overflow-y-auto border-r px-4 py-6 md:flex',
          dark ? 'border-white/10 bg-ink text-white' : 'border-rule bg-surface text-ink',
        )}
      >
        <div className="px-2 text-lg font-extrabold">
          {brand === undefined ? <Wordmark width={120} inverse={dark} /> : brand}
        </div>
        <nav aria-label="Разделы" className="mt-8 flex flex-col gap-1">
          {navItems.map((item) => {
            const active = isActive(item);
            return (
              <a
                key={item.key}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-3 rounded-control px-3 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? dark
                      ? 'bg-lime text-ink'
                      : 'bg-purple-10 text-purple'
                    : dark
                      ? 'text-white/70 hover:bg-white/10'
                      : 'text-muted hover:bg-page hover:text-ink',
                )}
              >
                <span aria-hidden="true">{item.icon}</span>
                {item.label}
                {!!item.badge && (
                  <span
                    className={cn(
                      'ml-auto flex h-5 min-w-5 items-center justify-center rounded-pill px-1 text-[11px] font-semibold',
                      dark ? 'bg-white/15 text-white' : 'bg-purple text-white',
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </a>
            );
          })}
        </nav>
        {promo && <div className="mt-auto pt-6">{promo}</div>}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-rule bg-surface px-4 md:h-20 md:px-6">
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2 md:justify-start">
            {/* На телефоне сайдбара нет, и шапка была пустой слева: название
                сервиса возвращает ориентир, где человек находится. */}
            <span className="text-lg font-extrabold text-ink md:hidden">
              {brand === undefined ? <Wordmark width={90} /> : brand}
            </span>
            {headerTitle}
            <button
              type="button"
              aria-label={search.placeholder}
              aria-haspopup="dialog"
              aria-expanded={paletteOpen}
              aria-keyshortcuts="Control+k Meta+k"
              onClick={() => {
                setMoreOpen(false);
                setPaletteOpen(true);
              }}
              className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-control text-muted hover:bg-purple-10 hover:text-purple md:border md:border-rule md:bg-page md:px-3 md:text-sm"
            >
              <Search size={18} aria-hidden="true" />
              <span className="hidden whitespace-nowrap md:block">{search.placeholder}</span>
              {search.shortcut && (
                <kbd className="ml-6 hidden rounded-md border border-rule bg-surface px-1.5 py-0.5 font-sans text-xs lg:block">
                  {search.shortcut}
                </kbd>
              )}
            </button>
          </div>
          <div className="flex min-w-0 items-center gap-2 md:gap-4">
            {messagesHref && (
              <a
                href={messagesHref}
                aria-label="Открыть сообщения"
                className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-page hover:text-ink"
              >
                <Bell size={18} aria-hidden="true" />
              </a>
            )}
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-10 text-sm font-semibold text-purple">
                {initials(user.name)}
              </span>
              <span className="hidden min-w-0 text-left text-sm leading-tight sm:block">
                <span className="block truncate font-medium text-ink">{user.name}</span>
                <span className="block truncate text-fine text-muted">{user.meta}</span>
              </span>
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-4 pt-5 pb-[calc(6rem+var(--safe-bottom,0px))] md:px-6 md:py-6">
          {children}
        </main>
      </div>

      <nav
        aria-label="Разделы"
        className={cn(
          'fixed inset-x-0 bottom-0 z-40 flex border-t md:hidden',
          dark ? 'border-white/10 bg-ink' : 'border-rule bg-surface',
        )}
        style={{ paddingBottom: 'var(--safe-bottom)' }}
      >
        {mobileTabs.map((item) => {
          const active = isActive(item);
          return (
            <a
              key={item.key}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={mobileTabClass(active, dark)}
            >
              <span aria-hidden="true">{item.icon}</span>
              {/* Одна строка: 11px помещают русские подписи в 1-2 слова в 60px.
                  Раньше подпись переносилась посреди слова, потому что размер
                  шрифта терялся при склейке классов (см. lib/cn.ts). */}
              <span className="w-full truncate px-0.5 text-center leading-tight">
                {item.shortLabel ?? item.label}
              </span>
              {!!item.badge && (
                <span className="absolute top-1 right-[calc(50%-18px)] flex h-4 min-w-4 items-center justify-center rounded-full bg-purple px-1 text-[10px] font-medium text-white">
                  {item.badge}
                </span>
              )}
            </a>
          );
        })}
        {hasMore && (
          <>
            <button
              ref={moreButtonRef}
              type="button"
              aria-expanded={moreOpen}
              aria-controls="shell-more-menu"
              data-active={moreActive ? 'true' : 'false'}
              onClick={() => setMoreOpen((open) => !open)}
              className={mobileTabClass(moreActive || moreOpen, dark)}
            >
              <span aria-hidden="true">
                <MoreHorizontal size={20} />
              </span>
              <span className="w-full truncate px-0.5 text-center leading-tight">Ещё</span>
            </button>
            {moreOpen && (
              <div
                ref={moreMenuRef}
                id="shell-more-menu"
                className={cn(
                  'absolute inset-x-0 bottom-full border-t p-2 shadow-overlay',
                  dark ? 'border-white/10 bg-ink' : 'border-rule bg-surface',
                )}
              >
                <ul className="grid grid-cols-2 gap-1">
                  {moreItems.map((item) => {
                    const active = isActive(item);
                    return (
                      <li key={item.key}>
                        <a
                          href={item.href}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'flex items-center gap-3 rounded-control px-3 py-3 text-sm font-medium',
                            active
                              ? dark
                                ? 'bg-lime text-ink'
                                : 'bg-purple-10 text-purple'
                              : dark
                                ? 'text-white/80 hover:bg-white/10'
                                : 'text-ink hover:bg-page',
                          )}
                        >
                          <span aria-hidden="true">{item.icon}</span>
                          {item.label}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </>
        )}
      </nav>
    </div>
  );
}

function mobileTabClass(active: boolean, dark: boolean): string {
  return cn(
    'relative flex min-w-0 flex-[1_0_60px] flex-col items-center gap-1 py-2.5 text-micro',
    active ? (dark ? 'text-lime' : 'text-purple') : dark ? 'text-white/60' : 'text-muted',
  );
}

function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}
