import Link from 'next/link';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { requireActor } from '../../lib/current-user';
import { SETTINGS_FIELDS, type SettingsValues } from './fields';
import { SettingsForm } from './settings-form';

export default async function SettingsPage() {
  await requireActor('admin');
  let values: SettingsValues | null = null;
  try {
    const db = await createSupabaseServerClient();
    const { data, error } = await db.from('settings').select('key, value').in('key', SETTINGS_FIELDS.map((field) => field.key));
    if (!error && data) {
      values = Object.fromEntries(SETTINGS_FIELDS.map(({ key }) => {
        const value: unknown = data.find((row) => row.key === key)?.value;
        return [key, typeof value === 'number' && Number.isFinite(value) ? String(value) : ''];
      })) as SettingsValues;
    }
  } catch { /* Render a retry path without pretending defaults came from the database. */ }
  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-2xl font-extrabold">Настройки платформы</h1>
        <p className="mt-1.5 text-fine text-muted">Параметры экономики и новых рассылок поставщикам.</p></div>
      {values ? <SettingsForm values={values} /> : <div role="alert" className="text-sm">
        <p>Не удалось загрузить настройки из базы.</p>
        <Link href="/admin/settings" className="mt-2 inline-block text-purple underline">Повторить загрузку</Link>
      </div>}
    </div>
  );
}
