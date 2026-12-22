import { expect, test } from '@playwright/test';
import { canRunLive, loginAs, skipLiveReason } from './fixtures';

test.skip(!canRunLive, skipLiveReason);

test('поиск закупок фильтрует обе группы без перехода и очищается', async ({ page }) => {
  await loginAs(page, 'buyer@demo.qajet.kz');
  const search = page.getByRole('searchbox', { name: 'Найти закупку' });
  const cases = page.locator('main a[href^="/buyer/requests/"]:not([href$="/new"])');
  const count = await cases.count();
  expect(count).toBeGreaterThan(1);
  const title = (await cases.first().innerText()).split('\n')[0] ?? '';
  await search.fill('Нет-такой-закупки-98314');
  await expect(cases).toHaveCount(0);
  await expect(page.getByText('Закупки не найдены')).toBeVisible();
  await search.fill(title.toLowerCase());
  await expect(cases.first()).toContainText(title);
  await page.getByRole('button', { name: 'Очистить поиск' }).click();
  await expect(cases).toHaveCount(count);
  await expect(page).toHaveURL(/\/buyer$/);
});

test('на телефоне статус не сжимает название предложения поставщика', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await loginAs(page, 'supplier@demo.qajet.kz');
  const first = page.locator('[aria-labelledby="sent-quotes-heading"] li').first();
  await expect(first).toBeVisible();
  const width = await first.evaluate(
    (row) => (row.firstElementChild?.clientWidth ?? 0) / row.clientWidth,
  );
  expect(width).toBeGreaterThan(0.9);
});

test('покупатель переносит бриф без повторного входа и сам подтверждает состав', async ({
  page,
}) => {
  await loginAs(page, 'buyer@demo.qajet.kz');
  await page.goto('/collections?program=event');
  await page.getByLabel('Общий бюджет, ₸').fill('720000');
  await page.getByRole('button', { name: 'Открыть заявку в кабинете' }).click();
  await expect(page).toHaveURL(/\/buyer\/requests\/new\?prepared=program$/);
  await expect(page.getByText(/100 получателей/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Применить бриф' }).click();
  await expect(page.getByRole('button', { name: 'Применить бриф' })).toHaveCount(0);
  await expect(page.getByLabel('Бюджет, ориентировочно')).toHaveValue('720000');
  await expect(page.getByLabel('Описание заявки')).toHaveValue(/Баннер 2×1 м/);
  expect(page.url()).not.toContain('720000');
  await expect(
    page.getByRole('navigation', { name: 'Разделы' }).locator('[aria-current=page]'),
  ).toContainText('Новая заявка');
});

test('навигация по разделам работает с клавиатуры и на телефоне', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await loginAs(page, 'buyer@demo.qajet.kz');
  const trigger = page.getByRole('button', { name: 'Найти раздел' });
  await trigger.click();
  const search = page.getByRole('dialog').getByRole('combobox');
  await expect(search).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Control+k');
  await search.fill('Команда');
  await search.press('Enter');
  await expect(page).toHaveURL(/\/buyer\/team$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('поставщик с активной сессией не попадает в заявку покупателя', async ({ page }) => {
  await loginAs(page, 'supplier@demo.qajet.kz');
  await page.goto('/login?prepared=program');
  await expect(page.getByRole('button', { name: 'Войти', exact: true })).toBeVisible();
});
