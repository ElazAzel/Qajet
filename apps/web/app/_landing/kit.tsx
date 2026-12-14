'use client';

import { Visual } from '../_components/visual';
import type { ProgramId } from '../lib/program-brief';
import styles from './showcase.module.css';
import { usePhotoMask } from './use-photo-mask';

export function Kit({ program }: { program: ProgramId }) {
  const mask = usePhotoMask();
  return (
    <span className={styles.kit}>
      <Visual asset={`2/${program}`} height={480} sizes="270px" ref={mask} />
      <span aria-hidden="true" className={styles.glint} />
    </span>
  );
}
