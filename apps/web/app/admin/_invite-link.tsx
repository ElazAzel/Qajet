'use client';

import { Button } from '@qajet/ui/primitives';
import { useState } from 'react';

/** Итог приглашения: письмо в очереди, ссылка - запасной путь, если почта не дошла. */
export function InviteLink({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex w-full flex-col items-start gap-2 rounded-control border border-rule bg-page p-3">
      <p role="status" className="text-fine text-ink">
        Приглашение создано, письмо поставлено в очередь. Если оно не дойдёт, отправьте эту ссылку
        сами. Она одноразовая и даёт вход в кабинет, поэтому передавайте её только адресату.
      </p>
      <input
        readOnly
        aria-label="Ссылка приглашения"
        value={link}
        onFocus={(event) => event.target.select()}
        className="field w-full"
      />
      <Button
        size="sm"
        variant="secondary"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(link);
            setCopied(true);
          } catch {
            // Буфер недоступен: ссылка остаётся в поле, её можно выделить вручную.
            setCopied(false);
          }
        }}
      >
        {copied ? 'Скопировано' : 'Скопировать ссылку'}
      </Button>
    </div>
  );
}
