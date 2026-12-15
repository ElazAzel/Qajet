import { mkdir, writeFile } from 'node:fs/promises';
import { brandMark, Wordmark } from '@qajet/ui/brand';
import { ImageResponse } from 'next/og.js';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const root = new URL('../../../', import.meta.url);
async function save(name: string, data: string | Uint8Array) {
  const target = new URL(name, root);
  await mkdir(new URL('.', target), { recursive: true });
  await writeFile(target, data);
}

const svg = (inverse: boolean) =>
  `${renderToStaticMarkup(createElement(Wordmark, { width: 541, inverse }))}\n`;
const logo = svg(false);
await save('apps/web/public/brand/qajet.svg', logo);
await save('apps/mobile/www/qajet.svg', logo);
await save('marketing/promo-video/public/qajet.svg', logo);
await save('marketing/promo-video/public/qajet-white.svg', svg(true));
for (const foreground of [false, true]) {
  const size = 512;
  // Tauri также берёт основной PNG для круглых значков Android.
  const image = new ImageResponse(brandMark({ box: size, safeZone: true, foreground }), {
    width: size,
    height: size,
  });
  await save(
    `tools/branding/${foreground ? 'q-foreground' : 'icon-512'}.png`,
    new Uint8Array(await image.arrayBuffer()),
  );
}
