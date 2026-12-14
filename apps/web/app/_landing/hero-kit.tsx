'use client';

import { usePrefersReducedMotion } from '@qajet/ui/motion';
import { type CSSProperties, useEffect, useRef } from 'react';
import { Visual } from '../_components/visual';
import styles from './hero-kit.module.css';

export function HeroKit() {
  const scene = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    const root = scene.current;
    const section = root?.closest('section');
    if (
      !root ||
      !section ||
      reduced ||
      !matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
        .matches
    )
      return;
    const position = (x: number, y: number) => {
      root.style.setProperty('--x', String(x));
      root.style.setProperty('--y', String(y));
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = section.getBoundingClientRect();
      position(
        (2 * (event.clientX - rect.left)) / rect.width - 1,
        (2 * (event.clientY - rect.top)) / rect.height - 1,
      );
    };
    const reset = () => position(0, 0);
    section.addEventListener('pointermove', move);
    section.addEventListener('pointerleave', reset);
    return () => {
      section.removeEventListener('pointermove', move);
      section.removeEventListener('pointerleave', reset);
    };
  }, [reduced]);

  return (
    <div ref={scene} className={styles.scene} aria-hidden="true">
      {(['box', 'shirt', 'notebook', 'bottle'] as const).map((name, i) => (
        <div
          key={name}
          className={styles.layer}
          style={{ '--delay': i * 60 + 'ms', '--depth': [4, 8, 14, 20][i] + 'px' } as CSSProperties}
        >
          <div className={styles.flight}>
            <div className={styles.art}>
              <Visual
                asset={'1/' + name}
                sizes="(min-width:768px) 42vw, 90vw"
                priority
                onLoad={
                  name === 'bottle'
                    ? ({ currentTarget }) =>
                        currentTarget.parentElement?.style.setProperty(
                          '--photo',
                          'url("' + currentTarget.currentSrc + '")',
                        )
                    : undefined
                }
              />
              {name === 'bottle' && <span className={styles.shine} />}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
