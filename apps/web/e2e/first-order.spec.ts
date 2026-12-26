import { expect, type Page, test } from '@playwright/test';
import {
  advanceStage,
  canRunLive,
  e2eTitle,
  gotoUntilButtonVisible,
  loginAs,
  press,
  RUN_ID,
  rowContaining,
  setSetting,
  skipLiveReason,
} from './fixtures';

/**
 * Первый настоящий заказ: ни клиент, ни поставщик ещё не входили в QAJET.
 *
 *   1. Админ подключает клиента и передаёт ссылку приглашения.
 *   2. Клиент по ссылке задаёт пароль и попадает в свой кабинет. Предпросмотр
 *      ссылки мессенджером её не гасит, второй раз она не срабатывает.
 *   3. Консьерж заводит заявку за клиента, который написал в WhatsApp.
 *   4. Поставщик без кабинета отвечает по ссылке RFQ.
 *   5. Клиент утверждает план, консьерж подтверждает доставку за поставщика с
 *      основанием, клиент принимает поставку.
 *
 * Все шаги - реальные экраны. Почта не участвует: ссылка берётся с экрана админа.
 */

test.skip(!canRunLive, skipLiveReason);

const visible = (page: Page, label: string) => page.getByLabel(label).locator('visible=true');

test('первый заказ: клиент по приглашению, заявка из WhatsApp, поставщик без кабинета', async ({
  browser,
}) => {
  test.setTimeout(240_000);
  const company = `E2E-${RUN_ID}-first-client`;
  const title = e2eTitle('first-order');
  const email = `e2e-${RUN_ID}-first@example.test`;
  const password = `E2E-${crypto.randomUUID()}-a1`;
  await setSetting(browser, 'Поставщиков в рассылке RFQ', '20');

  const contexts = await Promise.all([0, 1, 2, 3].map(() => browser.newContext()));
  const [admin, client, concierge, supplier] = (await Promise.all(
    contexts.map((context) => context.newPage()),
  )) as [Page, Page, Page, Page];
  try {
    // 1. Подключение клиента
    await loginAs(admin, 'admin@demo.qajet.kz');
    await admin.goto('/admin/companies');
    await admin.getByLabel('Тип').selectOption('buyer');
    await admin.getByLabel('Название').fill(company);
    await admin.getByLabel('БИН').fill(String(Date.now()).slice(-12).padStart(12, '1'));
    await admin.getByLabel('Город').fill('Алматы');
    await admin.getByLabel('Имя owner-а').fill('E2E First Client');
    await admin.getByLabel('Email owner-а').fill(email);
    await admin.getByRole('button', { name: 'Создать компанию и отправить приглашение' }).click();
    const link = await admin.getByLabel('Ссылка приглашения').inputValue();
    expect(link).toContain('/auth/invite?token_hash=');

    // 2. Вход клиента. Загрузка ссылки без нажатия - это предпросмотр WhatsApp.
    await client.request.get(link);
    await client.goto(link);
    await client.getByRole('button', { name: 'Принять приглашение' }).click();
    await client.waitForURL(/\/auth\/set-password/);
    await client.getByLabel('Новый пароль').fill(password);
    await client.getByLabel('Повторите пароль').fill(password);
    await client.getByRole('button', { name: 'Сохранить пароль' }).click();
    await client.waitForURL(/\/buyer$/);

    await supplier.goto(link);
    await supplier.getByRole('button', { name: 'Принять приглашение' }).click();
    await supplier.waitForURL(/\/login\?auth_error=1/);
    await expect(supplier.getByText('Ссылка уже использована или устарела')).toBeVisible();

    // 3. Заявка за клиента
    await loginAs(concierge, 'concierge@demo.qajet.kz');
    await concierge.goto('/concierge');
    await concierge
      .getByRole('link', { name: 'Заявка за клиента' })
      .locator('visible=true')
      .click();
    await concierge.waitForURL(/\/concierge\/requests\/new/);
    const submit = concierge
      .getByRole('button', { name: 'Отправить заявку' })
      .locator('visible=true');
    await submit.click();
    await expect(concierge.getByText('Выберите клиента').locator('visible=true')).toBeVisible();
    await visible(concierge, 'Клиент').selectOption({ label: company });
    await visible(concierge, 'Название заявки').fill(title);
    await concierge
      .getByRole('button', { name: 'Добавить позицию из каталога' })
      .locator('visible=true')
      .click();
    const deadline = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
    await visible(concierge, 'Нужна дата доставки').fill(deadline);
    await submit.click();
    await concierge.waitForURL(/\/concierge\?created=request/);

    await client.goto('/buyer');
    await expect(client.getByText(title).first(), 'клиент видит заявку у себя').toBeVisible();

    await concierge.goto('/concierge');
    await rowContaining(concierge, title).getByRole('button', { name: 'Взять в работу' }).click();
    await concierge.waitForURL(/\/concierge\/orders\//);
    const orderUrl = concierge.url();
    const orderId = orderUrl.split('/').pop() as string;
    await press(concierge, concierge.getByRole('button', { name: '→ Оценён' }));
    await press(concierge, concierge.getByRole('button', { name: 'Выставить счёт на P80' }));
    await visible(concierge, 'Фактически поступило, ₸').fill('2000000000');
    await visible(concierge, 'Банковский reference').fill(`E2E-PRE-${Date.now()}`);
    await press(
      concierge,
      concierge.getByRole('button', { name: 'Подтвердить перевод и продолжить' }),
    );
    await press(concierge, concierge.getByRole('button', { name: '→ RFQ отправлен' }));
    await expect(concierge.getByRole('button', { name: '→ КП получены' })).toBeVisible();

    // 4. Ответ по ссылке. Демо-поставщик с кабинетом сюда не подходит: берём любого другого.
    const links = concierge.locator('a[href^="/rfq/respond/"]').locator('visible=true');
    const names = (await links.allTextContents()).map((name) => name.trim());
    const demoSupplier = await demoSupplierName(browser);
    const offline = names.find((name) => !name.includes(demoSupplier)) as string;
    expect(offline, 'в рассылке есть поставщик без кабинета').toBeTruthy();
    const href = await links.nth(names.indexOf(offline)).getAttribute('href');
    await supplier.goto(href as string);
    await press(supplier, supplier.getByRole('button', { name: 'Берусь за заказ' }));
    await supplier.getByLabel('Цена за ед., ₸').first().fill('4500');
    await supplier.getByLabel('Срок, дней').first().fill('10');
    await supplier.getByLabel('Подготовка, ₸').first().fill('0');
    await supplier.getByLabel('Мин. партия, шт.').first().fill('1');
    await supplier.getByRole('checkbox').first().check();
    await press(supplier, supplier.getByRole('button', { name: 'Отправить КП' }));
    await advanceStage(concierge, orderUrl, '→ КП получены');

    // 5. План, исполнение, доставка за поставщика, приёмка
    await press(
      concierge,
      await gotoUntilButtonVisible(concierge, orderUrl, 'Предложить этот план'),
    );
    await press(
      client,
      await gotoUntilButtonVisible(
        client,
        `/buyer/orders/${orderId}/confirm`,
        'Подтверждаю заказ на этих условиях',
      ),
    );
    await concierge.goto(orderUrl);
    await visible(concierge, 'Reference').first().fill(`E2E-PAYOUT-${Date.now()}`);
    await press(concierge, concierge.getByRole('button', { name: 'Подтвердить выплату' }).first());
    await advanceStage(concierge, orderUrl, '→ В производстве');
    await advanceStage(concierge, orderUrl, '→ Отгружен');

    const confirm = await gotoUntilButtonVisible(concierge, orderUrl, 'Подтвердить за поставщика');
    await expect(confirm, 'без основания подтвердить нельзя').toBeDisabled();
    await visible(concierge, 'Чем подтверждена доставка').fill('Накладная № 12, фото от клиента');
    await press(concierge, confirm);
    await expect(concierge.getByText('Доставлен', { exact: true }).first()).toBeVisible();

    await client.goto(`/buyer/orders/${orderId}`);
    await press(client, client.getByRole('button', { name: 'Принять поставку' }));
    await expect(client.getByRole('button', { name: 'Принять поставку' })).toHaveCount(0);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('повторное приглашение: до входа ссылку видит админ, после входа - только почта клиента', async ({
  browser,
}) => {
  test.setTimeout(120_000);
  const company = `E2E-${RUN_ID}-resend-client`;
  const password = `E2E-${crypto.randomUUID()}-a1`;
  const contexts = await Promise.all([0, 1].map(() => browser.newContext()));
  const [admin, client] = (await Promise.all(contexts.map((context) => context.newPage()))) as [
    Page,
    Page,
  ];
  try {
    await loginAs(admin, 'admin@demo.qajet.kz');
    await admin.goto('/admin/companies');
    await admin.getByLabel('Название').fill(company);
    await admin.getByLabel('БИН').fill(String(Date.now()).slice(-12).padStart(12, '2'));
    await admin.getByLabel('Город').fill('Алматы');
    await admin.getByLabel('Имя owner-а').fill('E2E Resend Client');
    await admin.getByLabel('Email owner-а').fill(`e2e-${RUN_ID}-resend@example.test`);
    await admin.getByRole('button', { name: 'Создать компанию и отправить приглашение' }).click();
    const first = await admin.getByLabel('Ссылка приглашения').inputValue();

    await admin.reload();
    const row = admin.getByRole('row').filter({ hasText: company });
    const resend = row.getByRole('button', { name: 'Повторить приглашение' });
    await resend.click();
    const second = await row.getByLabel('Ссылка приглашения').inputValue();
    expect(second).not.toBe(first);

    // Новая ссылка отменяет прежнюю: потерянное письмо не остаётся вторым входом.
    await client.goto(first);
    await client.getByRole('button', { name: 'Принять приглашение' }).click();
    await client.waitForURL(/auth_error=1/);
    await client.goto(second);
    await client.getByRole('button', { name: 'Принять приглашение' }).click();
    await client.waitForURL(/\/auth\/set-password/);
    await client.getByLabel('Новый пароль').fill(password);
    await client.getByLabel('Повторите пароль').fill(password);
    await client.getByRole('button', { name: 'Сохранить пароль' }).click();
    await client.waitForURL(/\/buyer$/);

    await admin.reload();
    await resend.click();
    await expect(row.getByText('Ссылка на новый пароль уйдёт только на его почту')).toBeVisible();
    await expect(row.getByLabel('Ссылка приглашения')).toHaveCount(0);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

/** Название компании демо-поставщика - единственного, кто в сиде входит в кабинет. */
async function demoSupplierName(browser: import('@playwright/test').Browser): Promise<string> {
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await loginAs(page, 'admin@demo.qajet.kz');
    await page.goto('/admin/companies');
    const row = page.getByRole('row').filter({ hasText: 'supplier@demo.qajet.kz' });
    return ((await row.locator('p').first().textContent()) ?? '').trim();
  } finally {
    await context.close();
  }
}
