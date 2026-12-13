'use server';

import { createClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { validateSettings, type SettingsState } from './fields';

export async function saveSettings(_previous: SettingsState, form: FormData): Promise<SettingsState> {
  const parsed = validateSettings(form);
  try {
    const session = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await session.auth.getUser();
    if (authError || !user) return { ok: false, message: 'Войдите в аккаунт администратора.', values: parsed.values };
    const { data: actor, error: roleError } = await session.from('users')
      .select('role, is_active, deactivated_at').eq('id', user.id).maybeSingle();
    if (roleError || actor?.role !== 'admin' || !actor.is_active || actor.deactivated_at) {
      return { ok: false, message: 'Изменять настройки может только активный администратор.', values: parsed.values };
    }
    if (!parsed.valid) return { ok: false, message: 'Проверьте значения полей.', errors: parsed.errors, values: parsed.values };
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return { ok: false, message: 'Сохранение недоступно: серверное подключение к базе не настроено. Обратитесь к администратору сервера.', values: parsed.values };
    // settings RLS permits writes only for service_role. Never expose this client
    // or accept arbitrary setting keys; authorize the session before creating it.
    const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const updatedAt = new Date().toISOString();
    const { error } = await db.from('settings').upsert(
      parsed.rows.map((row) => ({ ...row, updated_at: updatedAt })), { onConflict: 'key' },
    );
    if (error) return { ok: false, message: 'База не сохранила настройки. Повторите попытку.', values: parsed.values };
  } catch {
    return { ok: false, message: 'Не удалось связаться с базой. Проверьте подключение и повторите попытку.', values: parsed.values };
  }
  revalidatePath('/admin/settings');
  revalidatePath('/metrics');
  revalidatePath('/concierge', 'layout');
  return { ok: true, message: 'Настройки сохранены.', values: parsed.values };
}
