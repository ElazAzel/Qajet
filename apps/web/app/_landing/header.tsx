'use client';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { CONTACTS } from '../lib/contacts';
import styles from './showcase.module.css';
export function PublicHeader() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    const outside = (e: Event) => {
      if (e.target instanceof Node && !header.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);
  return (
    <header className={styles.header} ref={header}>
      <div className="relative mx-auto flex h-18 max-w-[1440px] items-center justify-between gap-4 px-5 sm:h-23 sm:px-10">
        <Link
          href="/"
          className="flex items-center gap-2 text-[25px] font-extrabold tracking-[-0.065em]"
          onClick={() => setOpen(false)}
        >
          <span
            aria-hidden="true"
            className="grid size-8 place-items-center rounded-[10px] bg-purple text-white"
          >
            <ArrowUpRight size={25} strokeWidth={3} />
          </span>
          QAJET
        </Link>
        <button
          aria-controls="public-menu"
          ref={button}
          aria-expanded={open}
          aria-label="Меню"
          type="button"
          onClick={() => setOpen(!open)}
          className="order-last grid size-11 place-items-center rounded-full bg-page md:hidden"
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          id="public-menu"
          aria-label="Основная навигация"
          className={`${styles.nav} ${open ? `flex ${styles.menu}` : 'hidden'} absolute inset-x-0 top-full flex-col gap-1 rounded-b-3xl bg-white px-6 pb-5 text-sm font-medium shadow-xl md:static md:flex md:flex-row md:gap-6 md:bg-transparent md:p-0 md:shadow-none`}
        >
          {[
            ['/#collections', 'Подборки'],
            ['/#how', 'Как это работает'],
            ['/#demo', 'Демо'],
            ['/terms/suppliers', 'Поставщикам'],
          ].map(([href, title]) => (
            <a
              key={title}
              href={href}
              className="w-full justify-start whitespace-nowrap md:w-auto"
              onClick={() => setOpen(false)}
            >
              {title}
            </a>
          ))}
          <a
            href={CONTACTS.whatsapp}
            target="_blank"
            rel="noreferrer"
            className="w-full font-semibold text-purple md:hidden!"
            onClick={() => setOpen(false)}
          >
            Обсудить задачу
          </a>
        </nav>
        <div className="ml-auto flex items-center gap-6 text-sm font-semibold md:ml-0">
          <Link href="/login" className="py-3 hover:text-purple">
            Войти
          </Link>
          <a
            href={CONTACTS.whatsapp}
            target="_blank"
            rel="noreferrer"
            className={`${styles.press} hidden rounded-full bg-purple px-5 py-3.5 text-white hover:bg-ink lg:flex`}
          >
            Обсудить задачу
          </a>
        </div>
      </div>
    </header>
  );
}
