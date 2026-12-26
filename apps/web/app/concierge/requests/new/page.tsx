import { createSupabaseServerClient } from '@/lib/supabase/server';
import { NewRequestForm } from '../../../buyer/requests/new/_new-request-form';

/** Заявка за клиента, который написал в WhatsApp или позвонил. */
export default async function ConciergeNewRequestPage() {
  const supabase = await createSupabaseServerClient();
  const { data: companies } = await supabase
    .from('companies')
    .select('id, name')
    .eq('type', 'buyer')
    .eq('is_active', true)
    .order('name', { ascending: true });

  if (!companies?.length) {
    return (
      <p className="max-w-md text-sm text-muted">
        Подключённых клиентов пока нет. Сначала админ создаёт компанию клиента в разделе «Компании»,
        затем заявку можно завести здесь.
      </p>
    );
  }
  return <NewRequestForm onBehalfOf={companies} />;
}
