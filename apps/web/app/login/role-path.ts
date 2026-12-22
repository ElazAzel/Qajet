import type { createSupabaseServerClient } from '@/lib/supabase/server';

/** Куда вести после входа - по роли и типу компании (agents.md §3). */
export async function redirectPathFor(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  userId: string,
): Promise<'/buyer' | '/supplier' | '/concierge' | '/admin' | null> {
  const { data: profile } = await supabase
    .from('users')
    .select('role, is_active, companies(type)')
    .eq('id', userId)
    .single();

  if (!profile?.is_active) return null;
  if (profile?.role === 'concierge') return '/concierge';
  if (profile?.role === 'admin') return '/admin';

  const companyType = (profile?.companies as { type?: string } | null)?.type;
  return companyType === 'supplier' ? '/supplier' : companyType === 'buyer' ? '/buyer' : null;
}
