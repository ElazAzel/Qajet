import postgres from 'postgres';
import { describe, expect, it } from 'vitest';

/**
 * Действия сотрудника QAJET за участника, у которого ещё нет кабинета:
 *  - заявка клиента, который написал в WhatsApp;
 *  - подтверждение доставки за поставщика, который работает по ссылке.
 *
 * Обе функции SECURITY DEFINER, поэтому граница актёра проверяется здесь, на
 * PostgreSQL. Каждый случай - в транзакции с откатом.
 */

const databaseUrl = process.env.DATABASE_URL;
const describeIfConfigured = databaseUrl ? describe : describe.skip;
const rollback = new Error('fixture rollback');
type Tx = postgres.TransactionSql;

interface Fixture {
  buyer: string;
  inactiveBuyer: string;
  otherBuyer: string;
  buyerOwner: string;
  otherBuyerOwner: string;
  concierge: string;
  admin: string;
  inactiveConcierge: string;
  /** Поставщик без единой учётной записи. */
  offline: string;
  /** Поставщик с владельцем, который уже входил в кабинет. */
  online: string;
  onlineOwner: string;
  /** Поставщик не из плана этого заказа. */
  stranger: string;
  request: string;
  order: string;
}

const ITEMS = [
  {
    name: 'Футболка',
    category: 'merch',
    qty: 50,
    unit: 'шт',
    specs: { itemKey: 'tshirt' },
    required_capabilities: ['screen_print'],
  },
];

async function scenario(run: (tx: Tx, f: Fixture) => Promise<void>) {
  const sql = postgres(databaseUrl as string, { max: 1, prepare: false });
  const id = () => crypto.randomUUID();
  try {
    await sql
      .begin(async (tx) => {
        const f: Fixture = {
          buyer: id(),
          inactiveBuyer: id(),
          otherBuyer: id(),
          buyerOwner: id(),
          otherBuyerOwner: id(),
          concierge: id(),
          admin: id(),
          inactiveConcierge: id(),
          offline: id(),
          online: id(),
          onlineOwner: id(),
          stranger: id(),
          request: id(),
          order: id(),
        };
        await tx`insert into companies (id, type, name, is_active) values
          (${f.buyer}, 'buyer', 'E2E-behalf buyer', true),
          (${f.inactiveBuyer}, 'buyer', 'E2E-behalf inactive buyer', false),
          (${f.otherBuyer}, 'buyer', 'E2E-behalf other buyer', true),
          (${f.offline}, 'supplier', 'E2E-behalf offline', true),
          (${f.online}, 'supplier', 'E2E-behalf online', true),
          (${f.stranger}, 'supplier', 'E2E-behalf stranger', true)`;
        const users: [string, string | null, string, boolean, boolean][] = [
          [f.buyerOwner, f.buyer, 'owner', true, true],
          [f.otherBuyerOwner, f.otherBuyer, 'owner', true, true],
          [f.concierge, null, 'concierge', true, true],
          [f.admin, null, 'admin', true, true],
          [f.inactiveConcierge, null, 'concierge', false, true],
          [f.onlineOwner, f.online, 'owner', true, true],
        ];
        for (const [uid, company, role, active, signedIn] of users) {
          await tx`insert into auth.users (id, last_sign_in_at) values (${uid}, ${signedIn ? new Date() : null})`;
          await tx`insert into public.users (id, company_id, role, full_name, email, is_active)
            values (${uid}, ${company}, ${role}, 'E2E-behalf', ${`e2e-behalf-${uid}@example.test`}, ${active})`;
        }
        await tx`insert into requests (id, buyer_company_id, created_by, title, raw_text)
          values (${f.request}, ${f.buyer}, ${f.buyerOwner}, 'E2E-behalf', 'E2E-behalf')`;
        await run(tx, f);
        throw rollback;
      })
      .catch((error) => {
        if (error !== rollback) throw error;
      });
  } finally {
    await sql.end();
  }
}

async function asOwner(tx: Tx) {
  await tx`reset role`;
}

async function asUser(tx: Tx, id: string) {
  await tx`reset role`;
  await tx`set local role authenticated`;
  await tx`select set_config('request.jwt.claims', ${JSON.stringify({ sub: id, role: 'authenticated' })}, true)`;
}

async function asAnon(tx: Tx) {
  await tx`reset role`;
  await tx`set local role anon`;
  await tx`select set_config('request.jwt.claims', '', true)`;
}

async function expectRejected(tx: Tx, reason: RegExp, call: (sp: Tx) => Promise<unknown>) {
  await expect(tx.savepoint((sp) => call(sp))).rejects.toThrow(reason);
}

/** Отправленный заказ, план которого делят указанные поставщики. */
async function shipOrder(tx: Tx, f: Fixture, suppliers: string[]) {
  await asOwner(tx);
  const plan = crypto.randomUUID();
  const total = suppliers.length * 100000;
  await tx`insert into plans (id, request_id, kind, total_supplier_kzt, delivery_kzt, commission_kzt, commission_base, total_kzt, supplier_count, explanation, status)
    values (${plan}, ${f.request}, 'recommended', ${total}, 0, 0, 'supplier_ex_delivery', ${total}, ${suppliers.length}, '{}', 'approved')`;
  await tx`insert into orders (id, request_id, approved_plan_id, state, concierge_user_id)
    values (${f.order}, ${f.request}, ${plan}, 'draft', ${f.concierge})`;
  for (const supplier of suppliers) {
    const [item, rfq, quote, line] = [0, 1, 2, 3].map(() => crypto.randomUUID()) as [
      string,
      string,
      string,
      string,
    ];
    await tx`insert into request_items (id, request_id, name, category, qty, unit)
      values (${item}, ${f.request}, 'Item', 'merch', 10, 'шт')`;
    await tx`insert into rfqs (id, request_id, supplier_company_id, token)
      values (${rfq}, ${f.request}, ${supplier}, ${crypto.randomUUID()})`;
    await tx`insert into quotes (id, rfq_id) values (${quote}, ${rfq})`;
    await tx`insert into quote_lines (id, quote_id, request_item_id, unit_price_kzt, lead_time_days)
      values (${line}, ${quote}, ${item}, 10000, 2)`;
    await tx`insert into plan_lines (plan_id, request_item_id, supplier_company_id, quote_line_id, qty, line_total_kzt, commission_pct, commission_kzt)
      values (${plan}, ${item}, ${supplier}, ${line}, 10, 100000, 15, 15000)`;
    await tx`insert into supplier_payouts (order_id, supplier_company_id, amount_kzt, status, paid_at)
      values (${f.order}, ${supplier}, 100000, 'paid', now())`;
  }
  // Путь до «Отправлен» проверен в order-write-guard; здесь он только подготовка.
  await tx`set local session_replication_role = replica`;
  await tx`update orders set state = 'shipped' where id = ${f.order}`;
  await tx`set local session_replication_role = origin`;
}

async function orderState(tx: Tx, f: Fixture) {
  await asOwner(tx);
  const [row] = await tx<{ state: string }[]>`select state from orders where id = ${f.order}`;
  return row?.state;
}

const createFor = (tx: Tx, company: string, key: string | null = null) =>
  tx<{ id: string }[]>`select public.create_request_for_company(
    ${company}, 'Мерч для команды', 'Написали в WhatsApp', null, 500000, 'Офис', 'Алматы',
    ${tx.json(ITEMS)}, ${key}) as id`;

const confirmFor = (tx: Tx, f: Fixture, supplier: string, basis = 'Накладная № 12') =>
  tx<
    { delivered: boolean }[]
  >`select public.confirm_delivery_for_supplier(${f.order}, ${supplier}, ${basis}) as delivered`;

describeIfConfigured('заявка за клиента: create_request_for_company', () => {
  it.each([
    ['консьерж', (f: Fixture) => f.concierge],
    ['админ', (f: Fixture) => f.admin],
  ])('%s создаёт поданную заявку выбранной компании, автор - сам сотрудник', async (_n, actor) =>
    scenario(async (tx, f) => {
      await asUser(tx, actor(f));
      const [created] = await createFor(tx, f.buyer);
      await asOwner(tx);
      const [row] = await tx`select buyer_company_id, created_by, status, title, budget_kzt
        from requests where id = ${created?.id ?? null}`;
      expect(row).toMatchObject({
        buyer_company_id: f.buyer,
        created_by: actor(f),
        status: 'submitted',
        title: 'Мерч для команды',
      });
      const items = await tx`select name, qty, required_capabilities from request_items
        where request_id = ${created?.id ?? null}`;
      expect(items).toMatchObject([
        { name: 'Футболка', qty: 50, required_capabilities: ['screen_print'] },
      ]);
    }),
  );

  it('клиент видит заявку в своём кабинете, чужая компания - нет', async () =>
    scenario(async (tx, f) => {
      await asUser(tx, f.concierge);
      const [created] = await createFor(tx, f.buyer);
      await asUser(tx, f.buyerOwner);
      expect(await tx`select id from requests where id = ${created?.id ?? null}`).toHaveLength(1);
      await asUser(tx, f.otherBuyerOwner);
      expect(await tx`select id from requests where id = ${created?.id ?? null}`).toHaveLength(0);
    }));

  it('повтор той же формы возвращает ту же заявку', async () =>
    scenario(async (tx, f) => {
      const key = crypto.randomUUID();
      await asUser(tx, f.concierge);
      const [first] = await createFor(tx, f.buyer, key);
      const [second] = await createFor(tx, f.buyer, key);
      expect(second?.id).toBe(first?.id);
      // Тот же ключ для другой компании - не повтор, а подмена получателя.
      await expectRejected(tx, /уже отправлена для другой компании/, (sp) =>
        createFor(sp, f.otherBuyer, key),
      );
    }));

  it.each([
    ['владелец покупателя', (f: Fixture) => f.buyerOwner],
    ['владелец поставщика', (f: Fixture) => f.onlineOwner],
    ['отключённый консьерж', (f: Fixture) => f.inactiveConcierge],
  ])('«%s» не создаёт заявку за другую компанию', async (_n, actor) =>
    scenario(async (tx, f) => {
      await asUser(tx, actor(f));
      await expectRejected(tx, /Только сотрудник QAJET/, (sp) => createFor(sp, f.otherBuyer));
    }),
  );

  it.each([
    ['поставщика', (f: Fixture) => f.online],
    ['отключённой компании', (f: Fixture) => f.inactiveBuyer],
    ['несуществующей компании', () => crypto.randomUUID()],
  ])('заявку для %s создать нельзя', async (_n, target) =>
    scenario(async (tx, f) => {
      await asUser(tx, f.concierge);
      await expectRejected(tx, /Компания-покупатель не найдена/, (sp) => createFor(sp, target(f)));
    }),
  );

  it('anon не может вызвать функцию вовсе', async () =>
    scenario(async (tx, f) => {
      await asAnon(tx);
      await expectRejected(tx, /permission denied/, (sp) => createFor(sp, f.buyer));
    }));
});

describeIfConfigured('доставка за поставщика: confirm_delivery_for_supplier', () => {
  it('консьерж подтверждает доставку поставщика без кабинета, основание сохраняется', async () =>
    scenario(async (tx, f) => {
      await shipOrder(tx, f, [f.offline]);
      await asUser(tx, f.concierge);
      const [result] = await confirmFor(tx, f, f.offline);
      expect(result?.delivered).toBe(true);
      expect(await orderState(tx, f)).toBe('delivered');
      const [row] = await tx`select confirmed_by, basis_note from order_supplier_deliveries
        where order_id = ${f.order}`;
      expect(row).toMatchObject({ confirmed_by: f.concierge, basis_note: 'Накладная № 12' });
      const [event] = await tx`select actor_user_id from order_stage_events
        where order_id = ${f.order} and to_state = 'delivered'`;
      expect(event?.actor_user_id).toBe(f.concierge);
    }));

  it('поставщик с приглашением, но без единого входа, считается работающим без кабинета', async () =>
    scenario(async (tx, f) => {
      const invited = crypto.randomUUID();
      await tx`insert into auth.users (id) values (${invited})`;
      await tx`insert into public.users (id, company_id, role, full_name, email)
        values (${invited}, ${f.offline}, 'owner', 'E2E-behalf', ${`e2e-behalf-${invited}@example.test`})`;
      await shipOrder(tx, f, [f.offline]);
      await asUser(tx, f.concierge);
      const [result] = await confirmFor(tx, f, f.offline);
      expect(result?.delivered).toBe(true);
    }));

  it('за поставщика с рабочим кабинетом сотрудник доставку не подтверждает', async () =>
    scenario(async (tx, f) => {
      await shipOrder(tx, f, [f.online]);
      await asUser(tx, f.admin);
      await expectRejected(tx, /подтверждает доставку сам/, (sp) => confirmFor(sp, f, f.online));
      expect(await orderState(tx, f)).toBe('shipped');
    }));

  it.each(['сотрудник первым', 'поставщик первым'])(
    'смешанный план закрывается, только когда подтверждены оба: %s',
    async (order) =>
      scenario(async (tx, f) => {
        await shipOrder(tx, f, [f.offline, f.online]);
        const staff = async () => {
          await asUser(tx, f.concierge);
          await confirmFor(tx, f, f.offline);
        };
        const supplier = async () => {
          await asUser(tx, f.onlineOwner);
          await tx`select public.confirm_supplier_delivery(${f.order})`;
        };
        const steps = order === 'сотрудник первым' ? [staff, supplier] : [supplier, staff];
        await steps[0]?.();
        expect(await orderState(tx, f)).toBe('shipped');
        await steps[1]?.();
        expect(await orderState(tx, f)).toBe('delivered');
      }),
  );

  it('без основания, для чужого поставщика и для неотправленного заказа - отказ', async () =>
    scenario(async (tx, f) => {
      await shipOrder(tx, f, [f.offline]);
      await asUser(tx, f.concierge);
      await expectRejected(tx, /Укажите основание/, (sp) => confirmFor(sp, f, f.offline, '  '));
      await expectRejected(tx, /нет в плане заказа/, (sp) => confirmFor(sp, f, f.stranger));
      await asOwner(tx);
      await tx`set local session_replication_role = replica`;
      await tx`update orders set state = 'in_production' where id = ${f.order}`;
      await tx`set local session_replication_role = origin`;
      await asUser(tx, f.concierge);
      await expectRejected(tx, /только для отправленного заказа/, (sp) =>
        confirmFor(sp, f, f.offline),
      );
    }));

  it('сотрудник не переводит заказ в «Доставлен» в обход подтверждения', async () =>
    scenario(async (tx, f) => {
      await shipOrder(tx, f, [f.offline, f.online]);
      await asUser(tx, f.concierge);
      const direct = (sp: Tx) => sp`update orders set state = 'delivered' where id = ${f.order}`;
      await expectRejected(tx, /Поставщик подтверждает доставку/, direct);
      await confirmFor(tx, f, f.offline);
      await expectRejected(tx, /должны подтвердить все поставщики/, direct);
      await expectRejected(
        tx,
        /row-level security/,
        (
          sp,
        ) => sp`insert into order_supplier_deliveries (order_id, supplier_company_id, confirmed_by)
          values (${f.order}, ${f.online}, ${f.concierge})`,
      );
    }));

  it.each([
    ['покупатель', (f: Fixture) => f.buyerOwner],
    ['другой поставщик', (f: Fixture) => f.onlineOwner],
    ['отключённый консьерж', (f: Fixture) => f.inactiveConcierge],
  ])('«%s» не подтверждает доставку за поставщика', async (_n, actor) =>
    scenario(async (tx, f) => {
      await shipOrder(tx, f, [f.offline]);
      await asUser(tx, actor(f));
      await expectRejected(tx, /Только сотрудник QAJET/, (sp) => confirmFor(sp, f, f.offline));
    }),
  );

  it('anon не может вызвать ни подтверждение, ни его список', async () =>
    scenario(async (tx, f) => {
      await shipOrder(tx, f, [f.offline]);
      await asAnon(tx);
      await expectRejected(tx, /permission denied/, (sp) => confirmFor(sp, f, f.offline));
      await expectRejected(
        tx,
        /permission denied/,
        (sp) => sp`select * from public.get_order_deliveries(${f.order})`,
      );
    }));

  it('список показывает сотруднику, за кого можно подтвердить, и пуст для остальных', async () =>
    scenario(async (tx, f) => {
      await shipOrder(tx, f, [f.offline, f.online]);
      await asUser(tx, f.concierge);
      await confirmFor(tx, f, f.offline);
      const rows =
        await tx`select supplier_company_id, supplier_name, has_account, confirmed_at, basis_note
        from public.get_order_deliveries(${f.order}) order by supplier_name`;
      expect(rows).toMatchObject([
        {
          supplier_company_id: f.offline,
          supplier_name: 'E2E-behalf offline',
          has_account: false,
          basis_note: 'Накладная № 12',
        },
        { supplier_company_id: f.online, has_account: true, confirmed_at: null, basis_note: null },
      ]);
      for (const actor of [f.buyerOwner, f.onlineOwner, f.inactiveConcierge]) {
        await asUser(tx, actor);
        expect(await tx`select * from public.get_order_deliveries(${f.order})`).toHaveLength(0);
      }
    }));
});
