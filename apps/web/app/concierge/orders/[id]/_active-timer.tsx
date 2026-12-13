'use client';

import { useEffect, useState } from 'react';
import { recordActiveTime } from '../../../lib/actions/time-actions';
import { activeMilliseconds } from '../../../lib/active-time';

export function ActiveTimer({ orderId }: { orderId: string }) {
  const [status, setStatus] = useState('Учёт активного времени включён');
  useEffect(() => {
    let previous = Date.now();
    let lastActivity = previous;
    let pending = 0;
    let visible = document.visibilityState === 'visible';
    let saving = false;
    let batch: { id: string; seconds: number } | null = null;
    const tick = () => {
      const now = Date.now();
      pending += activeMilliseconds(previous, now, lastActivity, visible);
      previous = now;
    };
    const activity = () => {
      tick();
      lastActivity = Date.now();
    };
    const save = async () => {
      tick();
      if (saving || (!batch && pending < 1000)) return;
      if (!batch) {
        const seconds = Math.min(60, Math.floor(pending / 1000));
        pending -= seconds * 1000;
        batch = { id: crypto.randomUUID(), seconds };
      }
      saving = true;
      try {
        const result = await recordActiveTime(orderId, batch.id, batch.seconds);
        if (result.ok) {
          batch = null;
          setStatus('Активное время сохранено');
        } else setStatus('Не удалось сохранить время — повторяем');
      } catch {
        setStatus('Нет связи — повторим сохранение');
      } finally {
        saving = false;
      }
    };
    const visibility = () => {
      tick();
      visible = document.visibilityState === 'visible';
      if (visible) lastActivity = Date.now();
      else void save();
    };
    const events = ['pointerdown', 'pointermove', 'keydown', 'scroll'] as const;
    for (const event of events) window.addEventListener(event, activity, { passive: true });
    document.addEventListener('visibilitychange', visibility);
    const interval = window.setInterval(() => {
      void save();
    }, 15_000);
    return () => {
      window.clearInterval(interval);
      for (const event of events) window.removeEventListener(event, activity);
      document.removeEventListener('visibilitychange', visibility);
      void save();
    };
  }, [orderId]);
  return (
    <p className="mb-4 text-xs text-muted" role="status">
      {status} · пауза через 60 секунд бездействия
    </p>
  );
}
