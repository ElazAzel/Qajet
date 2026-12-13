import type { OrderState } from './order-state';

/** Activity is measured in the browser; this maps the order to its work category. */
export const STAGE_BUCKET_BY_STATE: Record<OrderState, string> = {
  draft: 'intake',
  estimated: 'intake',
  prepaid: 'sourcing',
  rfq_sent: 'sourcing',
  quotes_received: 'normalization',
  plan_proposed: 'approval',
  awaiting_internal_approval: 'approval',
  plan_approved: 'approval',
  suppliers_paid: 'execution',
  in_production: 'execution',
  shipped: 'execution',
  delivered: 'execution',
  accepted: 'closing',
  closed: 'closing',
  on_hold: 'exception',
  disputed: 'exception',
  cancelled: 'exception',
};
