import postgres from 'postgres';
import { describe, expect, it } from 'vitest';

/**
 * Машина состояний заказа — триггер `orders_enforce_transition` (0001, текущая
 * версия функции — 0038).
 *
 * Аудит отметил RPC (0022, 0028, 0037), которые пишут `update orders set state`
 * напрямую. Безопасно это только потому, что триггер BEFORE UPDATE срабатывает
 * на любой путь записи. Тест проверяет самый сильный обход — прямой UPDATE
 * суперпользователем вне PostgREST и вне guard_order_actor: запрещённый переход
 * обязан падать и здесь. Всё откатывается.
 */

const databaseUrl = process.env.DATABASE_URL;
const describeIfConfigured = databaseUrl ? describe : describe.skip;
const rollback = new Error('fixture rollback');

describeIfConfigured('машина состояний заказа', () => {
  it('прямой UPDATE суперпользователем не может перепрыгнуть стадии', async () => {
    const sql = postgres(databaseUrl as string, { max: 1, prepare: false });
    try {
      await sql
        .begin(async (tx) => {
          const [order] = await tx<{ id: string; state: string }[]>`
            select id, state from orders where state not in ('accepted', 'closed') limit 1`;
          expect(order, 'нужен хотя бы один незакрытый заказ в локальной базе').toBeDefined();
          if (!order) return;

          await expect(
            tx`update orders set state = 'closed' where id = ${order.id}`,
          ).rejects.toMatchObject({
            code: '23514',
            message: expect.stringContaining('не определён в машине состояний'),
          });
          throw rollback;
        })
        .catch((error) => {
          if (error !== rollback) throw error;
        });
    } finally {
      await sql.end();
    }
  });
});
