import type { SupabaseClient } from '@supabase/supabase-js';
import { expect, it } from 'vitest';
import { loadMetrics } from './metrics';

it('counts approved deals, paid accepted repeat orders, and completed-order time only', async () => {
  const rows: Record<string, unknown> = {
    rfqs: [{ request_id: 'draft' }, { request_id: 'done' }],
    orders: [
      {
        id: 'draft-order',
        request_id: 'draft',
        state: 'rfq_sent',
        approved_plan_id: 'placeholder',
        final_cost_kzt: null,
      },
      {
        id: 'done-order',
        request_id: 'done',
        state: 'closed',
        approved_plan_id: 'plan',
        final_cost_kzt: 1000,
      },
    ],
    requests: [
      {
        buyer_company_id: 'buyer',
        orders: [{ state: 'closed' }],
        prepayments: [{ status: 'paid' }],
      },
      {
        buyer_company_id: 'buyer',
        orders: [{ state: 'rfq_sent' }],
        prepayments: [{ status: 'paid' }],
      },
      {
        buyer_company_id: 'unpaid',
        orders: [{ state: 'accepted' }],
        prepayments: [{ status: 'issued' }],
      },
    ],
    plans: [{ commission_kzt: 200, total_kzt: 1000 }],
    time_entries: [
      { order_id: 'done-order', seconds: 3600 },
      { order_id: 'draft-order', seconds: 100000 },
    ],
    model_snapshots: null,
    settings: { value: 23 },
  };
  const db = {
    from(table: string) {
      const query = {
        select: () => query,
        eq: () => query,
        in: () => query,
        order: () => query,
        limit: () => query,
        maybeSingle: () => Promise.resolve({ data: rows[table] }),
        // biome-ignore lint/suspicious/noThenProperty: Supabase query builders are intentionally awaitable.
        then: (resolve: (value: unknown) => unknown) =>
          Promise.resolve({ data: rows[table] }).then(resolve),
      };
      return query;
    },
  } as unknown as SupabaseClient;
  const metrics = await loadMetrics(db);
  expect(metrics.rfqConversion).toEqual({ requestsWithRfq: 2, requestsWithRfqAndOrder: 1 });
  expect(metrics.repeatCompanies).toEqual({ total: 1, repeat: 0 });
  expect(metrics.avgHoursPerOrder).toBe(1);
});
