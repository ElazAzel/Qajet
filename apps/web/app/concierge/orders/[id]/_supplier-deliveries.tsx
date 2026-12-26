'use client';

import { useAsyncAction } from '@qajet/ui/hooks';
import { Button } from '@qajet/ui/primitives';
import { useState } from 'react';
import { confirmDeliveryForSupplier } from '../../../lib/actions/supplier-actions';

export interface SupplierDelivery {
  supplierCompanyId: string;
  supplierName: string;
  /** Кто-то из поставщика уже входил в кабинет: он подтверждает сам. */
  hasAccount: boolean;
  confirmedAt: string | null;
  basisNote: string | null;
}

/** Кто из поставщиков подтвердил доставку и форма для тех, у кого нет кабинета. */
export function SupplierDeliveries({
  orderId,
  deliveries,
}: {
  orderId: string;
  deliveries: SupplierDelivery[];
}) {
  return (
    <section
      aria-label="Доставка по поставщикам"
      className="rounded-card border border-rule bg-surface p-4"
    >
      <h2 className="text-fine font-semibold text-ink">Доставка по поставщикам</h2>
      <p className="mt-1 text-micro text-muted">
        Заказ станет «Доставлен», когда подтверждены все. Поставщик с кабинетом подтверждает сам.
      </p>
      <ul className="mt-3 flex flex-col gap-4">
        {deliveries.map((delivery) => (
          <li key={delivery.supplierCompanyId} className="flex flex-col gap-1.5">
            <p className="text-sm font-semibold text-ink">{delivery.supplierName}</p>
            {delivery.confirmedAt ? (
              <p className="text-fine text-status-success-fg">
                Доставка подтверждена
                {delivery.basisNote ? ` сотрудником QAJET: ${delivery.basisNote}` : ''}
              </p>
            ) : delivery.hasAccount ? (
              <p className="text-fine text-muted">Ждём подтверждения в кабинете поставщика</p>
            ) : (
              <ConfirmForm orderId={orderId} delivery={delivery} />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function ConfirmForm({ orderId, delivery }: { orderId: string; delivery: SupplierDelivery }) {
  const { run, pending, error } = useAsyncAction(confirmDeliveryForSupplier);
  const [basis, setBasis] = useState('');
  return (
    <form
      className="flex flex-col items-start gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        run(orderId, delivery.supplierCompanyId, basis);
      }}
    >
      <label className="flex w-full flex-col gap-1 text-fine text-muted">
        Чем подтверждена доставка
        <input
          value={basis}
          onChange={(event) => setBasis(event.target.value)}
          maxLength={500}
          placeholder="Накладная № 12, фото от клиента"
          className="field w-full"
        />
      </label>
      <Button type="submit" loading={pending} disabled={!basis.trim()}>
        {pending ? 'Подтверждаю…' : 'Подтвердить за поставщика'}
      </Button>
      {error && (
        <p role="alert" className="text-fine text-signal">
          {error}
        </p>
      )}
    </form>
  );
}
