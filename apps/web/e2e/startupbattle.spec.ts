import { expect, test } from '@playwright/test';

// Public pitch page: deliberately needs no Supabase session or seeded database.
test('pitch page is public and the presentation is available', async ({ page }) => {
  const response = await page.goto('/startupbattle');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Внешний отдел закупок для HR и маркетинга',
  );
  await expect(page.locator('#progress')).toContainText('2 повторных клиента');
  await expect(page).toHaveTitle(/QAJET/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /внешний отдел закупок/,
  );
  const pitchUrl =
    process.env.NEXT_PUBLIC_PITCH_PDF_URL?.trim() || '/startupbattle/QAJET-pitch.pdf';
  const download = page.getByRole('link', { name: /Скачать презентацию/ });
  await expect(page.getByRole('link', { name: /Питч-дек/ })).toHaveAttribute('href', pitchUrl);
  await expect(download).toHaveAttribute('href', pitchUrl);
  await expect(download).toHaveAttribute('download', 'QAJET-pitch.pdf');
  const pdf = await page.request.get('/startupbattle/QAJET-pitch.pdf');
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()['content-type']).toContain('application/pdf');
  const bytes = await pdf.body();
  expect(bytes.length).toBeLessThan(4 * 1024 * 1024);
  const source = bytes.toString('latin1');
  expect(source.startsWith('%PDF-')).toBe(true);
  expect(source.match(/\/Type\s*\/Page\b/g)).toHaveLength(8);
  expect(source.match(/\/Subtype\s*\/Image\b/g)).toHaveLength(8);
  expect(source).not.toContain('/Font');
  await expect(page.getByRole('link', { name: /Написать @qajet.io/ })).toHaveAttribute(
    'href',
    'https://www.instagram.com/qajet.io/',
  );
});

test('cost breakdown and deadline demo work with the keyboard', async ({ page }) => {
  await page.goto('/startupbattle');
  await page.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#product table')).toBeVisible();
  await expect(page.getByRole('cell', { name: '255 000 ₸' })).toBeVisible();

  const result = page.locator('#product [role=status]');
  await expect(result).toContainText('1 352 650 ₸');
  await page.getByRole('button', { name: '7 дней' }).focus();
  await page.keyboard.press('Enter');
  await expect(result).toContainText('1 421 500 ₸');
  await expect(result).toContainText('6 дней');
  await page.getByRole('button', { name: '3 дня' }).click();
  await expect(result).toContainText('Нет подходящего плана');
  await expect(result).not.toContainText('₸');
  await page.getByRole('button', { name: '14 дней' }).click();
  await expect(result).toContainText('1 352 650 ₸');
});

for (const width of [320, 375, 768, 1440]) {
  test(`page fits a ${width}px viewport`, async ({ page }) => {
    const hydrationErrors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error' && /hydrat/i.test(message.text())) {
        hydrationErrors.push(message.text());
      }
    });
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/startupbattle');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const firstBarSegment = page
      .locator('[role="img"][aria-label^="Товар:"]')
      .first()
      .locator('div')
      .first();
    await firstBarSegment.scrollIntoViewIfNeeded();
    await expect
      .poll(() => firstBarSegment.evaluate((element) => element.getBoundingClientRect().width))
      .toBeGreaterThan(50);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    await page.getByRole('link', { name: 'Сравнить планы' }).click();
    await expect(page).toHaveURL(/#product$/);
    await expect(page.getByRole('button', { name: '7 дней' })).toBeInViewport();
    await page.getByRole('link', { name: /Обсудить пилот/ }).click();
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.getByRole('link', { name: /Написать @qajet.io/ })).toBeVisible();
    expect(hydrationErrors).toEqual([]);
  });
}

test('one demo, four product views and two distinct pilot requests', async ({ page }) => {
  await page.goto('/startupbattle');
  await expect(page.locator('main > section')).toHaveCount(10);
  await expect(page.locator('main fieldset')).toHaveCount(1);
  await expect(page.locator('#process img')).toHaveCount(4);
  for (const img of await page.locator('#process img').all()) {
    await img.scrollIntoViewIfNeeded();
    await img.evaluate((el) => (el as HTMLImageElement).decode());
  }
  await expect(page.locator('#learning')).toContainText('30 закрытых заказов');
  await expect(page.locator('main')).not.toContainText('15%');
  await expect(page.locator('#product [role=status]')).toContainText('обещал');
  const links = page.locator('#contact a[href^="https://wa.me/"]');
  await expect(links).toHaveCount(2);
  expect(await links.first().getAttribute('href')).not.toEqual(
    await links.last().getAttribute('href'),
  );
});
