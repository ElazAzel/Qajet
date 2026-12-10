'use client';

import { motion } from 'motion/react';
import { type ReactNode, useEffect, useRef } from 'react';
import { cn } from '../lib/cn';
import { easing, seconds } from './tokens';

/**
 * Панели рабочего стола консьержа: карточка заказа, панель подбора,
 * рабочее пространство сведения КП. Въезжают сбоку, а не проявляются
 * на месте — консьерж должен физически чувствовать «я углубился внутрь».
 *
 * Только transform (x) и opacity. Ширина панели не анимируется —
 * это ломает react-resizable-panels, который сам владеет layout.
 *
 * Только вход, без выхода: в App Router уходящая панель держала бы уже
 * новый серверный контент, а режим «дождаться выхода» задерживал бы
 * следующий экран. Первый рендер не анимируется вовсе — иначе HTML с
 * сервера пришёл бы невидимым (opacity: 0) до гидратации.
 */

export type PanelSlideFrom = 'right' | 'left';

export interface PanelSlideProps {
  children: ReactNode;
  /** Ключ панели: смена ключа = смена контента = новая анимация входа. */
  panelKey: string;
  from?: PanelSlideFrom;
  className?: string;
}

export function PanelSlide({ children, panelKey, from = 'right', className }: PanelSlideProps) {
  const offset = from === 'right' ? 24 : -24;
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
  }, []);

  return (
    <motion.div
      key={panelKey}
      className={cn('min-h-0', className)}
      initial={mounted.current ? { opacity: 0, x: offset } : false}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: seconds('base'), ease: easing.standard }}
    >
      {children}
    </motion.div>
  );
}
