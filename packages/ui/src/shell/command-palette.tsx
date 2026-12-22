'use client';

import { Command } from 'cmdk';
import { Search, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

/** Быстрый переход между разделами текущей роли. */
export interface CommandPaletteItem {
  key: string;
  label: string;
  hint?: string;
  onSelect: () => void;
  group: string;
}

/**
 * `open`/`onOpenChange` необязательны: без них палитра держит состояние
 * сама (⌘K и глобальный хоткей Tauri), с ними - им может управлять и
 * оболочка, чтобы кнопка поиска в хедере открывала то же самое окно, а не
 * оставалась кнопкой без действия.
 */
export function CommandPalette({
  items,
  open: controlledOpen,
  onOpenChange,
}: {
  items: CommandPaletteItem[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      const resolve = (prev: boolean) => (typeof next === 'function' ? next(prev) : next);
      if (onOpenChange) onOpenChange(resolve(controlledOpen ?? uncontrolledOpen));
      else setUncontrolledOpen(resolve);
    },
    [controlledOpen, onOpenChange, uncontrolledOpen],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.code === 'KeyK' || event.key.toLowerCase() === 'k') &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setOpen]);

  // Одна и та же страница открывается и в браузере, и в оболочке Tauri
  // (apps/desktop) - глобальный хоткей там ловит нативный слой ОС (браузер
  // физически не может зарегистрировать хоткей вне своей вкладки) и
  // пересылает команду через Tauri IPC. `@tauri-apps/api` в браузере без
  // моста `window.__TAURI_INTERNALS__` не грузим вовсе - обычный веб-визит
  // не должен тянуть и не тянет этот код.
  useEffect(() => {
    if (typeof window === 'undefined' || !('__TAURI_INTERNALS__' in window)) return;
    let unlisten: (() => void) | undefined;
    import('@tauri-apps/api/event').then(({ listen }) => {
      listen('global-shortcut:command-palette', () => setOpen(true)).then((fn) => {
        unlisten = fn;
      });
    });
    return () => unlisten?.();
  }, [setOpen]);

  const groups = groupBy(items, (item) => item.group);

  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open) {
      node.showModal();
      node.querySelector('input')?.focus();
    } else {
      node.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialog}
      aria-label="Найти раздел"
      className="shadow-overlay mx-auto mt-[12dvh] w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-card bg-surface text-ink backdrop:bg-ink/40"
      onCancel={() => setOpen(false)}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      {open && (
        <Command label="Найти раздел">
          <div className="flex items-center gap-3 border-b border-rule px-3 py-1">
            <Search size={18} className="text-muted" aria-hidden="true" />
            <Command.Input
              placeholder="Название раздела"
              className="min-h-11 min-w-0 flex-1 text-base placeholder:text-muted"
            />
            <button
              type="button"
              aria-label="Закрыть"
              className="grid size-11 place-items-center rounded-control text-muted hover:bg-page"
              onClick={() => setOpen(false)}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <Command.List className="max-h-[min(50dvh,22rem)] overflow-y-auto p-2">
            <Command.Empty className="px-3 py-6 text-center text-fine text-muted">
              Нет такого раздела. Попробуйте другое название.
            </Command.Empty>
            {Object.entries(groups).map(([group, groupItems]) => (
              <Command.Group
                key={group}
                heading={group}
                className="px-1 py-1 text-micro text-muted [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5"
              >
                {groupItems.map((item) => (
                  <Command.Item
                    key={item.key}
                    onSelect={() => {
                      item.onSelect();
                      setOpen(false);
                    }}
                    className="flex min-h-11 cursor-pointer items-center justify-between rounded-control px-3 py-2 text-sm text-ink data-[selected=true]:bg-purple-10 data-[selected=true]:text-purple"
                  >
                    <span>{item.label}</span>
                    {item.hint && (
                      <span className="numeric text-micro text-muted">{item.hint}</span>
                    )}
                  </Command.Item>
                ))}
              </Command.Group>
            ))}
          </Command.List>
        </Command>
      )}
    </dialog>
  );
}

/** Группировка команд по заголовку секции - вынесена наружу для юнит-теста. */
export function groupBy<T>(items: T[], key: (item: T) => string): Record<string, T[]> {
  const result: Record<string, T[]> = {};
  for (const item of items) {
    const k = key(item);
    const bucket = result[k];
    if (bucket) {
      bucket.push(item);
    } else {
      result[k] = [item];
    }
  }
  return result;
}
