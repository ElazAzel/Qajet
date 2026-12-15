'use client';

import { usePrefersReducedMotion } from '@qajet/ui/motion';
import { useEffect, useRef, useState } from 'react';
import { Visual } from '../_components/visual';

export function FinalKit() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [lit, setLit] = useState(false);
  useEffect(() => {
    if (!root.current || reduced || lit) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setLit(true);
        observer.disconnect();
      }
    });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [lit, reduced]);
  return (
    <div ref={root} className="relative aspect-[4/3]">
      <Visual
        asset="5/closed"
        sizes="420px"
        height={480}
        smallOnly
        className={`absolute inset-0 w-full transition-opacity duration-600 motion-reduce:hidden ${lit ? 'opacity-0' : 'opacity-100'}`}
      />
      <Visual
        asset="5/lit"
        sizes="420px"
        height={480}
        smallOnly
        className={`absolute inset-0 w-full transition-opacity duration-600 motion-reduce:opacity-100 motion-reduce:transition-none ${lit ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}
