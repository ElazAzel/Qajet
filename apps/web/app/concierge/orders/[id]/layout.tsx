import { ActiveTimer } from './_active-timer';
import { ManualTime } from './_manual-time';

export default async function OrderLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <>
      <ActiveTimer orderId={id} />
      <ManualTime orderId={id} />
      {children}
    </>
  );
}
