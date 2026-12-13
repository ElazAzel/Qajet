'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import { STAGE_BUCKET_BY_STATE } from '../autotimer';
import { requireCurrentUser } from '../current-user';
import type { OrderState } from '../order-state';

export async function recordManualTime(orderId: string, entryId: string, minutes: number) {
  const user = await requireCurrentUser();
  if (user.role !== 'concierge' && user.role !== 'admin') return { ok: false };
  if (
    !Number.isInteger(minutes) ||
    minutes < 1 ||
    minutes > 480 ||
    !/^[0-9a-f-]{36}$/i.test(entryId)
  )
    return { ok: false };
  const db = await createSupabaseServerClient();
  const { data: order, error: loadError } = await db
    .from('orders')
    .select('state')
    .eq('id', orderId)
    .maybeSingle();
  if (loadError || !order) return { ok: false };
  const stage = STAGE_BUCKET_BY_STATE[order.state as OrderState];
  if (!stage) return { ok: false };
  const { error } = await db
    .from('time_entries')
    .insert({
      id: entryId,
      order_id: orderId,
      user_id: user.id,
      stage,
      seconds: minutes * 60,
      source: 'manual',
    });
  return { ok: !error || error.code === '23505' };
}

export async function recordActiveTime(orderId: string, entryId: string, seconds: number) {
  const user = await requireCurrentUser();
  if (user.role !== 'concierge' && user.role !== 'admin') return { ok: false };
  if (
    !Number.isInteger(seconds) ||
    seconds < 1 ||
    seconds > 60 ||
    !/^[0-9a-f-]{36}$/i.test(entryId)
  )
    return { ok: false };
  const db = await createSupabaseServerClient();
  const { data: order, error: loadError } = await db
    .from('orders')
    .select('state')
    .eq('id', orderId)
    .maybeSingle();
  if (loadError || !order) return { ok: false };
  const stage = STAGE_BUCKET_BY_STATE[order.state as OrderState];
  if (!stage || order.state === 'closed' || order.state === 'cancelled') return { ok: false };
  const { error } = await db
    .from('time_entries')
    .insert({ id: entryId, order_id: orderId, user_id: user.id, stage, seconds, source: 'auto' });
  // A retry of an acknowledged or interrupted request must not double-count.
  return { ok: !error || error.code === '23505' };
}
