import { beforeEach, describe, expect, it, vi } from 'vitest';
import { validateSettings } from './fields';

const mocks = vi.hoisted(() => ({ session: vi.fn(), createClient: vi.fn(), revalidate: vi.fn() }));
vi.mock('@/lib/supabase/server', () => ({ createSupabaseServerClient: mocks.session }));
vi.mock('@supabase/supabase-js', () => ({ createClient: mocks.createClient }));
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidate }));
import { saveSettings } from './actions';

function form() {
  const data = new FormData();
  data.set('commission_rate_pct', '23');
  data.set('hourly_cost_kzt', '5000');
  data.set('rfq_batch_size_per_item', '5');
  data.set('rfq_exploration_every_n', '4');
  return data;
}

describe('settings validation', () => {
  it.each(['21', '24', '22,5'])('accepts commission %s', (value) => {
    const data = form(); data.set('commission_rate_pct', value);
    expect(validateSettings(data).valid).toBe(true);
  });
  it.each(['', ' ', '20.9', '24.1', 'NaN', 'Infinity', '0x17', '2e1'])('rejects commission %s', (value) => {
    const data = form(); data.set('commission_rate_pct', value);
    expect(validateSettings(data).errors.commission_rate_pct).toBeTruthy();
  });
  it.each(['0', '-1', '2.5', '101'])('rejects invalid RFQ counts %s', (value) => {
    const data = form(); data.set('rfq_batch_size_per_item', value); data.set('rfq_exploration_every_n', value);
    expect(Object.keys(validateSettings(data).errors)).toHaveLength(2);
  });
  it('rejects missing, duplicate and invalid hourly values', () => {
    const data = form(); data.delete('hourly_cost_kzt');
    expect(validateSettings(data).valid).toBe(false);
    data.set('hourly_cost_kzt', '-1');
    expect(validateSettings(data).valid).toBe(false);
    data.set('hourly_cost_kzt', '1000001');
    expect(validateSettings(data).valid).toBe(false);
    data.set('hourly_cost_kzt', '0');
    expect(validateSettings(data).valid).toBe(true);
    data.append('commission_rate_pct', '24');
    expect(validateSettings(data).valid).toBe(false);
  });
});

describe('settings action authorization and persistence', () => {
  const upsert = vi.fn();
  function session(role = 'admin', active = true) {
    mocks.session.mockResolvedValue({ auth: { getUser: async () => ({ data: { user: { id: 'admin-id' } } }) },
      from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { role, is_active: active, deactivated_at: null } }) }) }) }) });
  }
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://localhost:54321');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-only');
    session();
    upsert.mockResolvedValue({ error: null });
    mocks.createClient.mockReturnValue({ from: () => ({ upsert }) });
  });
  it.each(['concierge', 'owner', 'manager'])('denies %s before privileged client creation', async (role) => {
    session(role);
    expect((await saveSettings({ ok: false, message: '' }, form())).ok).toBe(false);
    expect(mocks.createClient).not.toHaveBeenCalled();
  });
  it('denies deactivated admins', async () => {
    session('admin', false);
    expect((await saveSettings({ ok: false, message: '' }, form())).ok).toBe(false);
    expect(mocks.createClient).not.toHaveBeenCalled();
  });
  it('does not write invalid input', async () => {
    const data = form(); data.set('commission_rate_pct', '25');
    expect((await saveSettings({ ok: false, message: '' }, data)).ok).toBe(false);
    expect(upsert).not.toHaveBeenCalled();
  });
  it('writes only allowlisted numeric settings in one statement', async () => {
    const data = form(); data.set('qajet_requisites', 'overwrite');
    expect((await saveSettings({ ok: false, message: '' }, data)).ok).toBe(true);
    expect(upsert).toHaveBeenCalledTimes(1);
    expect(upsert.mock.calls[0]?.[0]).toHaveLength(4);
    expect(upsert.mock.calls[0]?.[0][0]).toMatchObject({ key: 'commission_rate_pct', value: 23 });
    expect(mocks.revalidate).toHaveBeenCalledWith('/metrics');
  });
  it('reports database failure without claiming success', async () => {
    upsert.mockResolvedValue({ error: { message: 'private detail' } });
    const result = await saveSettings({ ok: false, message: '' }, form());
    expect(result.ok).toBe(false);
    expect(result.message).not.toContain('private detail');
    expect(mocks.revalidate).not.toHaveBeenCalled();
  });
});
