import { expect, test } from '@playwright/test';

// Public pitch page: deliberately needs no Supabase session or seeded database.
test('pitch page is public and the presentation is available', async ({ page }) => {
  const response = await page.goto('/startupbattle');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Мерч для команды под ключ.');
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

test('cost breakdown and kit selector work with the keyboard', async ({ page }) => {
  await page.goto('/startupbattle');
  await page.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.getByRole('cell', { name: '153 000 ₸' })).toBeVisible();
  await page.getByRole('tab', { name: 'Сотрудникам', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'На событие', exact: true })).toBeFocused();
  await expect(page.getByRole('tabpanel')).toHaveCount(1);
  await expect(page.getByRole('tabpanel')).toContainText('Бейсболка');
  await page.keyboard.press('End');
  await expect(page.getByRole('tabpanel')).toContainText('Свеча');
  await page.keyboard.press('Home');
  await expect(page.getByRole('tab', { name: 'Сотрудникам', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  for (const tab of await page.getByRole('tab').all()) {
    await tab.click();
    const quote = page.getByRole('tabpanel').getByRole('link', { name: /Запросить расчёт/ });
    await expect(quote).toHaveAttribute('href', /^https:\/\/wa\.me\/77000204791\?text=/);
    expect(decodeURIComponent((await quote.getAttribute('href')) ?? '')).toContain(
      await tab.innerText(),
    );
    const image = page.getByRole('tabpanel').getByRole('img');
    await expect(image).toBeVisible();
    await expect
      .poll(() =>
        image.evaluate(
          (element) =>
            element instanceof HTMLImageElement && element.complete && element.naturalWidth > 0,
        ),
      )
      .toBe(true);
  }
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
    await page.getByRole('link', { name: 'Выбрать набор' }).click();
    await expect(page).toHaveURL(/#product$/);
    await expect(page.getByRole('tab', { name: 'Сотрудникам', exact: true })).toBeInViewport();
    await page.getByRole('link', { name: /Обсудить пилот/ }).click();
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.getByRole('link', { name: /Написать @qajet.io/ })).toBeVisible();
    expect(hydrationErrors).toEqual([]);
  });
}
