import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('собирает бриф без входа и передаёт его в WhatsApp только по действию пользователя', async ({
  page,
}) => {
  await page.goto('/collections');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Соберите закупку под вашу задачу',
  );
  await page.getByLabel('Количество получателей').fill('50');
  await page.getByLabel('Общий бюджет, ₸').fill('500000');
  const summary = page.getByRole('complementary', { name: 'Итог брифа' });
  await expect(summary).toContainText('500 000 ₸');
  await expect(summary).toContainText('10 000 ₸');
  const target = await page
    .getByRole('link', { name: 'Обсудить готовый бриф' })
    .getAttribute('href');
  expect(target).not.toBeNull();
  const whatsapp = new URL(target ?? '');
  expect(whatsapp.hostname).toBe('wa.me');
  expect(whatsapp.searchParams.get('text')).toContain('Общий бюджет клиента: 500 000');
  expect(page.url()).not.toMatch(/500000|budget=/);
  await page.getByLabel('Количество получателей').fill('1');
  await expect(page.getByRole('main').getByRole('alert')).toContainText('от 20 до 150');
  await expect(page.getByRole('link', { name: 'Обсудить готовый бриф' })).toHaveCount(0);
});

test('ошибки бюджета и даты связаны с полями и исчезают после исправления', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/collections');
  await page.getByRole('link', { name: 'К итогу брифа' }).click();
  await expect(page.getByRole('complementary', { name: 'Итог брифа' })).toBeFocused();
  const budget = page.getByLabel('Общий бюджет, ₸');
  const date = page.getByLabel('Желаемая дата получения');
  const copy = page.getByRole('button', { name: 'Скопировать бриф' });
  await budget.fill('0');
  await date.fill('2000-01-01');
  await expect(budget).toHaveAttribute('aria-invalid', 'true');
  await expect(budget).toHaveAccessibleDescription(/целое число от 1 до/);
  await expect(date).toHaveAccessibleDescription(/сегодняшнюю или более позднюю дату/);
  await expect(copy).toBeDisabled();
  await budget.fill('500000');
  await expect(budget).toHaveAttribute('aria-invalid', 'false');
  await expect(date).toHaveAttribute('aria-invalid', 'true');
  await date.clear();
  await expect(copy).toBeEnabled();
  await expect(page.getByRole('main').getByRole('alert')).toHaveCount(0);
});

test('сохраняет бриф в этой вкладке и переносит его в форму входа без суммы в URL', async ({
  page,
}) => {
  await page.goto('/collections?program=event');
  await page.getByLabel('Общий бюджет, ₸').fill('720000');
  await page.getByRole('button', { name: 'Открыть заявку в кабинете' }).click();
  await expect(page).toHaveURL(/\/login\?prepared=program$/);
  await expect(
    page.getByText('После входа откроется подготовленная заявка.', { exact: false }),
  ).toBeVisible();
  await expect(page.locator('input[name="brief"]')).toHaveValue(
    'program=event&qty=100&city=almaty&budget=720000',
  );
  expect(page.url()).not.toContain('720000');
  // No sign-in or database write is attempted by this public scenario.
});

test('доступен на мобильном экране и с клавиатуры', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/collections');
  await page.getByRole('button', { name: /Участникам события/ }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: /Участникам события/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  // Смена набора не сбрасывает уже выбранное количество (79ee92e).
  await expect(page.getByLabel('Количество получателей')).toHaveValue('50');
  await expect(page.getByText('Баннер 2×1 м', { exact: true }).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  const audit = await new AxeBuilder({ page }).analyze();
  expect(audit.violations).toEqual([]);
});

test('лимит на телефоне совпадает с брифом и не превышает бюджет', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/collections?program=welcome');
  const total = page.getByLabel('Общий бюджет, ₸');
  await total.fill('9999');
  const summary = page.getByRole('complementary', { name: 'Итог брифа' });
  await expect(summary).toContainText('199 ₸');
  const link = page.getByRole('link', { name: 'Обсудить готовый бриф' });
  const target = new URL((await link.getAttribute('href')) ?? '');
  expect(target.searchParams.get('text')).toContain('199 ₸');
  await page.getByText('Текст брифа для согласования').click();
  await expect(page.getByLabel('Готовый бриф')).toHaveValue(target.searchParams.get('text') ?? '');
  await total.fill('49');
  await expect(summary).toContainText('менее 1 ₸');
  await total.clear();
  await expect(summary).not.toContainText('Лимит на получателя');
});

test('бюджет на человека сам превращается в общий и следует за тиражом', async ({ page }) => {
  await page.goto('/collections');
  const total = page.getByLabel('Общий бюджет, ₸');
  const perPerson = page.getByRole('button', { name: '10 000 ₸' });
  await perPerson.click();
  await expect(perPerson).toHaveAttribute('aria-pressed', 'true');
  await expect(total).toHaveValue('500000');
  await page.getByLabel('Количество получателей').fill('80');
  await expect(total).toHaveValue('800000');
  await expect(page.getByRole('complementary', { name: 'Итог брифа' })).toContainText('800 000 ₸');
  // Своя сумма важнее подсказки.
  await total.fill('650000');
  await expect(perPerson).toHaveAttribute('aria-pressed', 'false');
  await page.getByLabel('Количество получателей').fill('60');
  await expect(total).toHaveValue('650000');
});
