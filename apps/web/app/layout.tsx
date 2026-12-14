import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { siteUrl } from './lib/site-url';
import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: 'QAJET — внешний отдел закупок',
    template: '%s · QAJET',
  },
  description:
    'Одна задача. Согласованный бюджет. Один закупочный партнёр. ' +
    'QAJET сравнивает не строки прайса, а целые исполнимые варианты решения закупочной задачи.',
  openGraph: { type: 'website', siteName: 'QAJET', locale: 'ru_KZ' },
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'QAJET',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#f4f4f6',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
