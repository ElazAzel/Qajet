import type { ReactNode } from 'react';
import styles from './access-layout.module.css';
import { Visual } from './visual';

export function AccessLayout({ children }: { children: ReactNode }) {
  return (
    <div className="lg:grid lg:grid-cols-2">
      {children}
      <div className="relative hidden bg-[#EDEBFB] lg:block">
        <Visual asset="6/access" sizes="50vw" height={853} className={styles.panel} />
      </div>
    </div>
  );
}
