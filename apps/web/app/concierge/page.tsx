import { Reveal } from '@qajet/ui/motion';

export default async function ConciergeHome({
  searchParams,
}: {
  searchParams: Promise<{ created?: string | string[] }>;
}) {
  const created = (await searchParams).created === 'request';
  return (
    <Reveal className="flex h-full flex-col items-center justify-center gap-2 py-24 text-center">
      <p className="text-lg font-semibold text-ink">
        {created ? 'Заявка клиента создана' : 'Выберите заказ слева'}
      </p>
      <p className="max-w-sm text-sm text-muted">
        {created
          ? 'Она в списке «Новые заявки». Нажмите «Взять в работу», чтобы завести заказ.'
          : 'Доска показывает активные заказы по приоритету - сначала споры и заказы, ждущие плана.'}
      </p>
    </Reveal>
  );
}
