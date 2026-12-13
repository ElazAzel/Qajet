import { expect, test } from '@playwright/test';

test('public landing opens from the production standalone server', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('link', { name: /^войти$/i })).toBeVisible();
});

/**
 * Посадочная за «три секунды»: кто мы и чем полезны — в первом экране, на
 * телефоне и на десктопе, без горизонтальной прокрутки.
 */
for (const viewport of [
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  test(`посадочная ${viewport.width}px: суть и действие в первом экране`, async ({ browser }) => {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    try {
      await page.goto('/');
      const heading = page.getByRole('heading', { level: 1 });
      await expect(heading).toContainText('Мерч и наборы');
      const cta = page.getByRole('link', { name: /Собрать закупку/ }).first();
      for (const locator of [heading, cta]) {
        const box = await locator.boundingBox();
        expect(box && box.y + box.height <= viewport.height, 'в первом экране').toBe(true);
      }
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
    } finally {
      await context.close();
    }
  });
}

test('мобильное меню и выбор набора сохраняют контекст закупки', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Меню' });
  await menu.click();
  await page.getByRole('link', { name: 'Подборки' }).click();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await page.locator('#collections a[href*="program=event"]').click();
  const qty = page.getByRole('spinbutton', { name: /Количество получателей/ });
  await qty.fill('120');
  const welcome = page.getByRole('button', { name: /Новым сотрудникам/ });
  await welcome.click();
  await expect(qty).toHaveValue('120');
  await expect(page).toHaveURL(/program=welcome/);
  await page.reload();
  await expect(welcome).toHaveAttribute('aria-pressed', 'true');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBeLessThanOrEqual(1);
});

test('посадочная: демо-видео без звука, с постером и не играет само при reduced motion', async ({
  browser,
}) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  try {
    await page.goto('/');
    const demo = page.getByRole('figure', { name: /Как это выглядит в продукте/ });
    await expect(demo).toBeVisible();
    const video = demo.locator('video');
    await expect(video).toHaveAttribute('poster', /qajet-demo-poster\.webp$/);
    await expect(video).toHaveAttribute('playsinline', '');
    expect(await video.evaluate((v: HTMLVideoElement) => v.muted)).toBe(true);
    expect(await video.evaluate((v: HTMLVideoElement) => v.autoplay)).toBe(false);
    await page.waitForTimeout(800);
    expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    // Управление доступно: человек сам решает, смотреть ли.
    expect(await video.evaluate((v: HTMLVideoElement) => v.controls)).toBe(true);
  } finally {
    await context.close();
  }
});

test('посадочная: шаги показаны реальными экранами продукта', async ({ page }) => {
  await page.goto('/');
  const steps = page.getByRole('list', { name: 'Как это работает' }).getByRole('listitem');
  await expect(steps).toHaveCount(4);
  for (const name of [/Что нужно закупить/, /Подбираем исполнителей/, /Документы заказа/]) {
    await expect(page.getByRole('img', { name })).toBeVisible();
  }
  // Пример фразы — тот же, что разбирает форма заявки (landing-example.test.ts).
  await expect(
    page.getByText('150 welcome-наборов для новых сотрудников', { exact: false }).first(),
  ).toBeVisible();
});

test('service worker не предзагружает демо-видео', async ({ request }) => {
  const response = await request.get('/sw.js');
  expect(response.ok()).toBe(true);
  const sw = await response.text();
  expect(sw).not.toContain('qajet-demo.mp4');
  expect(sw).not.toMatch(/qajet-role-[a-z]+\.mp4/);
});

/**
 * Ролики по ролям: посетитель выбирает роль и видит путь именно этой роли.
 * Видео не грузится, пока его не попросили (preload="none"), и само не играет.
 */
test('посадочная: путь каждой роли — отдельный ролик по вкладке', async ({ page }) => {
  await page.goto('/');
  const section = page.getByRole('region', { name: 'Как это выглядит у каждой роли' });
  const tabs = section.getByRole('tab');
  await expect(tabs).toHaveText(['Покупатель', 'Консьерж QAJET', 'Поставщик']);
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');

  for (const [index, role] of ['buyer', 'concierge', 'supplier'].entries()) {
    if (index === 0) {
      await tabs.nth(index).click();
    } else {
      // Клавиатура: стрелка вправо переводит на следующую роль.
      await tabs.nth(index - 1).focus();
      await page.keyboard.press('ArrowRight');
    }
    await expect(tabs.nth(index)).toHaveAttribute('aria-selected', 'true');
    if (index > 0) await expect(tabs.nth(index)).toBeFocused();
    const video = section.getByRole('tabpanel').locator('video');
    await expect(video).toHaveCount(1);
    await expect(video.locator('source')).toHaveAttribute(
      'src',
      `/landing/roles/qajet-role-${role}.mp4`,
    );
    await expect(video).toHaveAttribute('preload', 'none');
    expect(await video.evaluate((v: HTMLVideoElement) => v.autoplay)).toBe(false);
    expect(await video.evaluate((v: HTMLVideoElement) => v.controls)).toBe(true);
  }
  const response = await page.request.get('/landing/roles/qajet-role-supplier.mp4');
  expect(response.ok()).toBe(true);
});
