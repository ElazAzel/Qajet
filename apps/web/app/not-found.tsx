import { Wordmark } from '@qajet/ui/brand';
import Link from 'next/link';
import { Visual } from './_components/visual';
import styles from './not-found.module.css';

/**
 * Общий 404 для всего сайта (agents.md — нет отдельного экрана для этого
 * в спеке, но брендированная страница нужна везде: неверная ссылка,
 * устаревшая закладка на удалённый заказ). До этого файла Next отдавал
 * дефолтную белую страницу "This page could not be found" — вне дизайн-
 * системы QAJET и без пути назад.
 */
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-page px-6 text-center">
      <Link href="/" aria-label="QAJET — главная" className="inline-flex min-h-11 items-center">
        <Wordmark width={112} />
      </Link>
      <div className="relative w-52 max-w-full">
        <Visual asset="7/box" sizes="208px" />
        <Visual asset="7/lid" sizes="208px" className={`absolute inset-0 ${styles.lid}`} />
      </div>
      <p className="text-6xl font-extrabold text-ink">404</p>
      <p className="text-fine text-muted">Страница не найдена — возможно, ссылка устарела.</p>
      <Link
        href="/"
        className="mt-2 inline-flex h-10 items-center justify-center rounded-control bg-purple px-5 text-sm font-medium text-white"
      >
        На главную
      </Link>
    </div>
  );
}
