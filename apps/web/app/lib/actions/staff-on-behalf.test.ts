import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ actor: vi.fn(), rpc: vi.fn(), logFailure: vi.fn() }));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('../current-user', () => ({
  requireCurrentUser: async () => ({ companyId: 'E2E-company' }),
  orderActorFor: mocks.actor,
}));
vi.mock('../server-log', () => ({ logActionFailure: mocks.logFailure }));
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({ rpc: mocks.rpc }),
}));

import { CATALOG } from '../catalog';
import { type CreateRequestInput, createRequestForCompany } from './request-actions';
import { confirmDeliveryForSupplier } from './supplier-actions';

const companyId = '10000000-0000-4000-8000-000000000001';
const orderId = '10000000-0000-4000-8000-000000000002';
const supplierId = '10000000-0000-4000-8000-000000000003';
const requestId = '10000000-0000-4000-8000-000000000004';
const submissionKey = '10000000-0000-4000-8000-000000000005';
const item = CATALOG[0];
const input: CreateRequestInput = {
  title: ' E2E мерч ',
  city: 'Алматы',
  description: 'Написали в WhatsApp',
  submissionKey,
  items: [{ itemKey: item.itemKey, qty: 60 }],
};

beforeEach(() => {
  vi.resetAllMocks();
  mocks.actor.mockReturnValue('concierge');
  mocks.rpc.mockResolvedValue({ data: requestId, error: null });
});

describe('createRequestForCompany', () => {
  it.each(['concierge', 'admin'])('%s отправляет заявку выбранной компании', async (role) => {
    mocks.actor.mockReturnValue(role);
    expect(await createRequestForCompany(companyId, input)).toEqual({ ok: true, requestId });
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith('create_request_for_company', {
      p_buyer_company_id: companyId,
      p_title: 'E2E мерч',
      p_raw_text: 'Написали в WhatsApp',
      p_deadline_date: null,
      p_budget_kzt: null,
      p_delivery_address: null,
      p_city: 'Алматы',
      p_items: [
        {
          name: item.name,
          category: item.category,
          qty: 60,
          unit: item.unit,
          specs: { itemKey: item.itemKey },
          required_capabilities: item.requiredCapabilities,
        },
      ],
      p_submission_key: submissionKey,
    });
  });

  it.each(['buyer', 'supplier'])('%s не обращается к базе', async (role) => {
    mocks.actor.mockReturnValue(role);
    expect(await createRequestForCompany(companyId, input)).toMatchObject({ ok: false });
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('без выбранной компании просит выбрать клиента', async () => {
    expect(await createRequestForCompany('', input)).toMatchObject({
      ok: false,
      code: 'invalid',
      fieldErrors: { company: 'Выберите клиента' },
    });
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('проверяет поля так же, как форма покупателя', async () => {
    expect(
      await createRequestForCompany(companyId, { ...input, deadlineDate: '2020-01-01' }),
    ).toMatchObject({ ok: false, fieldErrors: { deadlineDate: 'Срок не может быть в прошлом' } });
    expect(await createRequestForCompany(companyId, { ...input, items: [] })).toMatchObject({
      ok: false,
      code: 'invalid',
    });
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
});

describe('confirmDeliveryForSupplier', () => {
  it('передаёт поставщика и основание и сообщает, закрыта ли стадия', async () => {
    mocks.rpc.mockResolvedValue({ data: true, error: null });
    expect(await confirmDeliveryForSupplier(orderId, supplierId, ' Накладная 12 ')).toEqual({
      ok: true,
      delivered: true,
    });
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith('confirm_delivery_for_supplier', {
      p_order_id: orderId,
      p_supplier_company_id: supplierId,
      p_basis: 'Накладная 12',
    });
  });

  it.each(['buyer', 'supplier'])('%s не подтверждает за другого', async (role) => {
    mocks.actor.mockReturnValue(role);
    expect(await confirmDeliveryForSupplier(orderId, supplierId, 'Накладная')).toMatchObject({
      ok: false,
    });
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('без основания к базе не обращается', async () => {
    expect(await confirmDeliveryForSupplier(orderId, supplierId, '  ')).toMatchObject({
      ok: false,
      error: 'Укажите основание: накладная, фото или подтверждение клиента',
    });
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
});
