import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  verify: vi.fn(),
  getUser: vi.fn(),
  updateUser: vi.fn(),
  rolePath: vi.fn(),
}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
}));
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({
    auth: { verifyOtp: mocks.verify, getUser: mocks.getUser, updateUser: mocks.updateUser },
  }),
}));
vi.mock('../lib/auth/password-policy', () => ({ validatePasswordPolicy: async () => null }));
vi.mock('../login/role-path', () => ({ redirectPathFor: mocks.rolePath }));

import { acceptInvitation, setPassword } from './actions';

const token = 'E2E-local-invite-hash';

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

beforeEach(() => {
  vi.resetAllMocks();
  mocks.verify.mockResolvedValue({ error: null });
  mocks.getUser.mockResolvedValue({ data: { user: { id: 'E2E-user' } } });
  mocks.updateUser.mockResolvedValue({ error: null });
  mocks.rolePath.mockResolvedValue('/buyer');
});

describe('acceptInvitation', () => {
  it.each(['invite', 'recovery'])(
    'обменивает токен %s и ведёт к установке пароля',
    async (type) => {
      await expect(acceptInvitation(form({ token_hash: token, type }))).rejects.toThrow(
        'redirect:/auth/set-password',
      );
      expect(mocks.verify).toHaveBeenCalledExactlyOnceWith({ token_hash: token, type });
    },
  );

  it('использованная или устаревшая ссылка ведёт на вход с объяснением', async () => {
    mocks.verify.mockResolvedValue({ error: { code: 'otp_expired', message: 'E2E-private' } });
    await expect(acceptInvitation(form({ token_hash: token, type: 'invite' }))).rejects.toThrow(
      'redirect:/login?auth_error=1',
    );
  });

  it.each([
    { token_hash: '', type: 'invite' },
    { token_hash: token, type: 'email_change' },
  ])('не обращается к Auth с негодной ссылкой: %j', async (fields) => {
    await expect(acceptInvitation(form(fields))).rejects.toThrow('redirect:/login?auth_error=1');
    expect(mocks.verify).not.toHaveBeenCalled();
  });
});

describe('setPassword', () => {
  const password = { password: 'E2E-synthetic', confirmation: 'E2E-synthetic' };

  it('после установки пароля открывает кабинет по роли, а не главную', async () => {
    await expect(setPassword(null, form({ ...password, next: '/' }))).rejects.toThrow(
      /^redirect:\/buyer$/,
    );
  });

  it('сохраняет явный внутренний адрес', async () => {
    await expect(setPassword(null, form({ ...password, next: '/buyer/team' }))).rejects.toThrow(
      /^redirect:\/buyer\/team$/,
    );
  });

  it('без сессии просит новую ссылку', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null } });
    expect(await setPassword(null, form(password))).toMatch(/Ссылка устарела/);
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });
});
