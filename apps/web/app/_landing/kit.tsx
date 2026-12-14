'use client';

import { Visual } from '../_components/visual';
import type { ProgramId } from '../lib/program-brief';
import styles from './showcase.module.css';

export function Kit({ program }: { program: ProgramId }) {
  return (
    <span className={styles.kit}>
      <Visual
        asset={`2/${program}`}
        height={480}
        sizes="270px"
        onLoad={({ currentTarget }) =>
          currentTarget.parentElement?.style.setProperty(
            '--photo',
            `url("${currentTarget.currentSrc}")`,
          )
        }
      />
      <span aria-hidden="true" className={styles.glint} />
    </span>
  );
}
