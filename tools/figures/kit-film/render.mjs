/** Снимает ролик по кадрам: node tools/figures/kit-film/render.mjs out.mp4 (нужны ffmpeg и Chrome). */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';

const require = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const FPS = 30;
const SECONDS = 30;
const out = process.argv[2] ?? 'qajet-kit.mp4';
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH });
const page = await browser.newPage({
  viewport: { width: 540, height: 960 },
  deviceScaleFactor: 2,
});
await page.goto(new URL('./index.html', import.meta.url).href);
await page.waitForLoadState('load');
const ffmpeg = spawn(
  'ffmpeg',
  // biome-ignore format: аргументы читаются парами
  ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', `${FPS}`, '-c:v', 'mjpeg', '-i', '-',
   '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out],
  { stdio: ['pipe', 'inherit', 'inherit'] },
);
for (let frame = 0; frame < FPS * SECONDS; frame++) {
  await page.evaluate((t) => window.render(t), frame / FPS);
  const image = await page.screenshot({ type: 'jpeg', quality: 95 });
  if (!ffmpeg.stdin.write(image)) await once(ffmpeg.stdin, 'drain');
}
ffmpeg.stdin.end();
const [code] = await once(ffmpeg, 'close');
await browser.close();
process.exitCode = code;
