'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { actionFailure } from '../action-result';
import { orderActorFor, requireCurrentUser } from '../current-user';
import { createInvitationLink, queueInvitationEmail, refuseTakenEmail } from '../invitations';
import type { ActionResult } from './request-actions';

const companyInputSchema = z
  .object({
    type: z.enum(['buyer', 'supplier']),
    name: z.string().trim().min(2).max(200),
    bin: z
      .string()
      .trim()
      .regex(/^\d{12}$/, 'БИН должен содержать 12 цифр'),
    city: z.string().trim().min(2).max(120),
    ownerEmail: z.string().trim().toLowerCase().email().max(320),
    ownerFullName: z.string().trim().min(2).max(120),
  })
  .strict();

export type CompanyInput = z.infer<typeof companyInputSchema>;

/** `inviteLink` - одноразовая ссылка входа: админ передаёт её сам, если письмо не дошло. */
export type InviteResult = ActionResult & { inviteLink?: string };

async function requireAdmin() {
  const user = await requireCurrentUser();
  return orderActorFor(user) === 'admin' ? user : null;
}

/** Создаёт пилотную B2B-компанию и её первого owner-а одним управляемым
 * admin-потоком. Публичная форма регистрации этого не делает. */
export async function createCompanyWithOwner(rawInput: CompanyInput): Promise<InviteResult> {
  const adminUser = await requireAdmin();
  if (!adminUser) return { ok: false, error: 'Только админ QAJET может подключать компании' };
  const parsed = companyInputSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false, error: 'Проверьте реквизиты компании и owner-а' };

  let service: ReturnType<typeof createSupabaseAdminClient>;
  try {
    service = createSupabaseAdminClient();
  } catch (error) {
    return actionFailure('company.createCompanyWithOwner', error, 'Admin API недоступен');
  }

  const input = parsed.data;
  const refusal = await refuseTakenEmail(
    service,
    'company.createCompanyWithOwner',
    input.ownerEmail,
  );
  if (refusal) return refusal;
  const { data: company, error: companyError } = await service
    .from('companies')
    .insert({
      type: input.type,
      name: input.name,
      bin: input.bin,
      city: input.city,
      is_active: true,
    })
    .select('id')
    .single();
  if (companyError || !company) {
    return actionFailure(
      'company.createCompanyWithOwner',
      companyError,
      'Не удалось создать компанию',
    );
  }

  const invited = await createInvitationLink(service, 'invite', input.ownerEmail, {
    full_name: input.ownerFullName,
    company_id: company.id,
    company_type: input.type,
    role: 'owner',
  });
  const { userId, link } = invited;
  if (!userId || !link) {
    await service.from('companies').delete().eq('id', company.id);
    return actionFailure(
      'company.createCompanyWithOwner',
      invited.error,
      'Не удалось создать приглашение owner-у',
    );
  }

  // Компания без owner-а или owner без письма - тупик, из которого форма не
  // выводит: повтор упрётся в занятые БИН и email. Поэтому откат целиком.
  const rollback = async (error: unknown) => {
    await service.auth.admin.deleteUser(userId);
    await service.from('users').delete().eq('id', userId);
    await service.from('companies').delete().eq('id', company.id);
    return actionFailure('company.createCompanyWithOwner', error);
  };

  const { error: profileError } = await service.from('users').insert({
    id: userId,
    company_id: company.id,
    email: input.ownerEmail,
    full_name: input.ownerFullName,
    role: 'owner',
    is_active: true,
  });
  if (profileError) return rollback(profileError);

  if (input.type === 'supplier') {
    const { error: supplierError } = await service.from('supplier_profiles').insert({
      company_id: company.id,
      categories: [],
      capabilities: [],
      portfolio_urls: [],
    });
    if (supplierError) return rollback(supplierError);
  }

  const emailError = await queueInvitationEmail(service, {
    userId,
    email: input.ownerEmail,
    companyName: input.name,
    link,
  });
  if (emailError) return rollback(emailError);

  revalidatePath('/admin');
  revalidatePath('/admin/companies');
  return { ok: true, inviteLink: link };
}

export async function verifySupplierCompany(
  companyId: string,
  status: 'approved' | 'rejected',
  note: string,
): Promise<ActionResult> {
  const adminUser = await requireAdmin();
  if (!adminUser) return { ok: false, error: 'Только админ QAJET может менять верификацию' };
  if (!z.string().uuid().safeParse(companyId).success) {
    return { ok: false, error: 'Компания указана некорректно' };
  }
  const cleanNote = note.trim();
  if (cleanNote.length > 1000) return { ok: false, error: 'Комментарий слишком длинный' };

  let service: ReturnType<typeof createSupabaseAdminClient>;
  try {
    service = createSupabaseAdminClient();
  } catch (error) {
    return actionFailure('company.verifySupplierCompany', error, 'Admin API недоступен');
  }
  const { error } = await service
    .from('companies')
    .update({
      verified_at: status === 'approved' ? new Date().toISOString() : null,
      verification_note: cleanNote || (status === 'approved' ? 'Проверено админом QAJET' : null),
    })
    .eq('id', companyId)
    .eq('type', 'supplier');
  if (error) return actionFailure('company.verifySupplierCompany', error);

  revalidatePath('/admin');
  revalidatePath('/admin/companies');
  return { ok: true };
}

/** Повторное приглашение не создаёт вторую public.users-строку: Auth
 * генерирует новую одноразовую ссылку, а отправку кладём в outbox. Пока owner не
 * входил, ссылку видит и админ. После первого входа это уже чужой кабинет:
 * ссылка на новый пароль уходит только на почту owner-а. */
export async function resendOwnerInvite(userId: string): Promise<InviteResult> {
  const adminUser = await requireAdmin();
  if (!adminUser) return { ok: false, error: 'Только админ QAJET может повторить приглашение' };
  if (!z.string().uuid().safeParse(userId).success)
    return { ok: false, error: 'Owner указан некорректно' };
  let service: ReturnType<typeof createSupabaseAdminClient>;
  try {
    service = createSupabaseAdminClient();
  } catch (error) {
    return actionFailure('company.resendOwnerInvite', error, 'Admin API недоступен');
  }
  const { data: owner, error: ownerError } = await service
    .from('users')
    .select('id, email, companies(name)')
    .eq('id', userId)
    .eq('role', 'owner')
    .maybeSingle();
  if (ownerError || !owner)
    return actionFailure('company.resendOwnerInvite', ownerError, 'Owner не найден');
  let invited = await createInvitationLink(service, 'invite', owner.email);
  const alreadyEntered = (invited.error as { code?: string } | null)?.code === 'email_exists';
  if (alreadyEntered) invited = await createInvitationLink(service, 'recovery', owner.email);
  if (!invited.link) {
    return actionFailure(
      'company.resendOwnerInvite',
      invited.error,
      'Не удалось создать ссылку приглашения',
    );
  }
  const company = Array.isArray(owner.companies) ? owner.companies[0] : owner.companies;
  const emailError = await queueInvitationEmail(service, {
    userId: owner.id,
    email: owner.email,
    companyName: company?.name,
    link: invited.link,
  });
  if (emailError) return actionFailure('company.resendOwnerInvite', emailError);
  return alreadyEntered ? { ok: true } : { ok: true, inviteLink: invited.link };
}
