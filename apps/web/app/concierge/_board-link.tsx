'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/**
 * Строка доски заказов. Открытый сейчас заказ отмечен aria-current и полосой
 * слева: консьерж видит, где он, не сверяя названия в двух колонках.
 * Путь читается на клиенте — серверный layout не знает текущего сегмента.
 */
export function BoardLink({ href, children }: { href: string; children: ReactNode }) {
  const pathname = usePathname();
  const current = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      data-kbd-row
      aria-current={current ? 'page' : undefined}
      className={
        current
          ? 'flex flex-col gap-1.5 border-b border-l-4 border-rule border-l-purple bg-purple-10 py-3 pr-4 pl-3'
          : 'flex flex-col gap-1.5 border-b border-rule px-4 py-3 hover:bg-page'
      }
    >
      {children}
    </Link>
  );
}
