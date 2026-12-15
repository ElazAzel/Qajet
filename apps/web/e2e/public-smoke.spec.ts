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

test('посадочная на телефоне: написать в WhatsApp можно из меню и в конце страницы', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Меню' }).click();
  await expect(
    page
      .getByRole('navigation', { name: 'Основная навигация' })
      .getByRole('link', { name: 'Обсудить задачу' }),
  ).toHaveAttribute('href', /wa\.me/);
  await page.keyboard.press('Escape');
  await expect(
    page.locator('main').getByRole('link', { name: 'Написать в WhatsApp' }),
  ).toBeVisible();
});

test('посадочная: «Демо» в меню ведёт к тому же ролику, что и кнопка первого экрана', async ({
  page,
}) => {
  await page.goto('/');
  const menuLink = page
    .getByRole('navigation', { name: 'Основная навигация' })
    .getByRole('link', { name: 'Демо' });
  await expect(menuLink).toHaveAttribute('href', '/#demo');
  await expect(page.getByRole('link', { name: 'Смотреть демо' })).toHaveAttribute('href', '#demo');
});

test('посадочная: заголовки разделов набраны одинаково', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const styles = await page.locator('main h2').evaluateAll((nodes) =>
    nodes.map((node) => {
      const { fontSize, fontWeight } = getComputedStyle(node);
      return `${fontSize}/${fontWeight}`;
    }),
  );
  expect(styles.length).toBeGreaterThan(3);
  expect(new Set(styles).size).toBe(1);
});

test('посадочная: кнопка на тёмном фоне не сливается с ним при наведении', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const section = page.getByRole('region', { name: /Опишите задачу/ });
  const cta = section.getByRole('link', { name: /Собрать закупку/ });
  await cta.hover();
  const ink = await page.evaluate(() => getComputedStyle(document.body).color);
  await page.waitForTimeout(400);
  expect(await cta.evaluate((node) => getComputedStyle(node).backgroundColor)).not.toBe(ink);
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

test('посадочная: полосы вариантов показаны в общей шкале', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const bars = page.getByRole('img', { name: /^Исполнение: / });
  await expect(bars).toHaveCount(2);
  const [cheaper, dearer] = await bars.evaluateAll((nodes) =>
    nodes.map((node) => node.getBoundingClientRect().width),
  );
  expect((cheaper ?? 0) / (dearer ?? 1)).toBeCloseTo(1_180_000 / 1_240_000, 2);
});

test('service worker не предзагружает демо-видео', async ({ request }) => {
  const response = await request.get('/sw.js');
  expect(response.ok()).toBe(true);
  const sw = await response.text();
  expect(sw).not.toContain('qajet-demo.mp4');
  expect(sw).not.toMatch(/\/visual[\\/]/);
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

test('посадочная: схема набора показывает, кто делает каждую часть', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const section = page.getByRole('region', { name: 'Один набор — четыре производства' });
  await section.scrollIntoViewIfNeeded();
  const parts = section.locator('details');
  await expect(parts).toHaveCount(4);
  await section.getByText('Термокружка', { exact: true }).click();
  await expect(section.getByText('размер логотипа', { exact: false })).toBeVisible();
  await expect(section.locator('details[open]')).toHaveCount(1);
  // Раскрытая часть остаётся яркой, остальные слои отступают.
  await expect(section.locator('[data-layer="tumbler"]')).toHaveCSS('opacity', '1');
  await expect(section.locator('[data-layer="shirt"]')).not.toHaveCSS('opacity', '1');
  for (const image of await section.locator('img').all())
    expect(await image.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBeGreaterThan(0);
});

test('посадочная: отвечает на вопросы о тираже, цене, сроке, договоре и проблемах', async ({
  page,
}) => {
  await page.goto('/');
  const faq = page.getByRole('region', { name: 'Вопросы перед первой закупкой' });
  await expect(faq.locator('details')).toHaveCount(5);
  await faq.getByText('Какой минимальный тираж?').click();
  await expect(faq.getByText('от 20 получателей', { exact: false })).toBeVisible();
  await faq.getByText('Сколько это стоит?').click();
  await faq.getByRole('link', { name: 'Указать бюджет на человека' }).click();
  await expect(page).toHaveURL(/\/collections$/);
});

test('посадочная: не обещает того, что ещё не подтверждено', async ({ page }) => {
  await page.goto('/');
  // §11.9: «проверенные» — только с раскрытием. Эффект по вычету ждёт бухгалтера.
  await expect(page.getByRole('main')).not.toContainText(/проверенн(ым|ые|ых) поставщик/i);
  await expect(page.getByRole('main')).not.toContainText(/налог/i);
});

test('слои набора доступны при отключённом движении и не сдвигают страницу', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const layers = page.locator('img[src^="/visual/1/"]');
    await expect(layers).toHaveCount(4);
    for (const layer of await layers.all()) {
      await expect(layer).toHaveAttribute('fetchpriority', 'high');
      await expect(layer).toHaveCSS('opacity', '1');
      await expect
        .poll(() => layer.evaluate((im: HTMLImageElement) => im.naturalWidth))
        .toBeGreaterThan(0);
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(1);
  }
});

test('набор реагирует на прокрутку и сохраняет маску блика после загрузки', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.goto('/');
  const bottle = page.locator('img[src^="/visual/1/bottle"]');
  await expect
    .poll(() =>
      bottle.evaluate((img) =>
        getComputedStyle(img.parentElement as HTMLElement).getPropertyValue('--photo'),
      ),
    )
    .toContain('/visual/1/bottle');
  await page.evaluate(() => window.scrollTo({ top: 410, behavior: 'instant' }));
  await expect
    .poll(() =>
      bottle.evaluate((img) => Number(getComputedStyle(img.parentElement as HTMLElement).opacity)),
    )
    .toBeLessThan(0.95);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect
    .poll(() =>
      bottle.evaluate((img) => getComputedStyle(img.parentElement as HTMLElement).opacity),
    )
    .toBe('1');
});

for (const path of [
  '/',
  '/collections',
  '/terms/suppliers',
  '/privacy',
  '/login',
  '/auth/recover',
  '/auth/set-password',
  '/startupbattle',
]) {
  test(`фирменный знак QAJET на ${path} ведёт на главную`, async ({ page }) => {
    await page.goto(path);
    const brand = page.getByRole('link', { name: 'QAJET — главная', exact: true }).first();
    await expect(brand).toBeVisible();
    await expect(brand.locator('svg')).toHaveAttribute('viewBox', '-2 -4 541 118');
    await expect(brand).toHaveAttribute('href', '/');
  });
}

test('фирменный знак в иконках QAJET', async ({ page, request }) => {
  for (const path of ['/icon', '/apple-icon', '/icons/192', '/icons/512', '/icons/512-maskable']) {
    const response = await request.get(path);
    expect(response.ok()).toBeTruthy();
    const png = await response.body();
    const size = png.readUInt32BE(16);
    expect(png.readUInt32BE(20)).toBe(size);
    const pixels = await page.evaluate(async (data) => {
      const image = await createImageBitmap(
        new Blob([Uint8Array.from(atob(data), (c) => c.charCodeAt(0))], { type: 'image/png' }),
      );
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('canvas');
      context.drawImage(image, 0, 0);
      const rgb = (x: number, y: number) =>
        Array.from(context.getImageData(x * image.width, y * image.height, 1, 1).data);
      return [rgb(0.02, 0.02), rgb(0.27, 0.45)];
    }, png.toString('base64'));
    expect(size).toBe(
      Number(path.split('/').at(-1)?.split('-')[0]) || (path === '/icon' ? 32 : 180),
    );
    expect(pixels).toEqual([
      [83, 56, 213, 255],
      [255, 255, 255, 255],
    ]);
  }
});
