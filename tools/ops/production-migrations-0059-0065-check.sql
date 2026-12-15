-- QAJET: какие из миграций 0059–0065 фактически стоят в базе.
-- Только чтение: ничего не меняет, бизнес-данные и секреты не показывает.
-- Куда вставить: Supabase → проект qajet (eoqcktgvnzayyinulbch) → SQL Editor → Run.
-- Смотрим на сами функции и политики, а не на журнал: миграции сюда
-- применялись через Supabase, поэтому журнала Drizzle может не быть.
WITH fn AS (
  SELECT p.proname AS name, p.prosrc AS body, p.prorettype::regtype::text AS returns
  FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public'
), pol AS (
  SELECT tablename, policyname, coalesce(qual, '') || ' ' || coalesce(with_check, '') AS body
  FROM pg_policies WHERE schemaname = 'public'
)
SELECT migration AS "миграция", what AS "что даёт",
  CASE WHEN applied THEN 'применена' ELSE 'НЕТ' END AS "состояние"
FROM (VALUES
  ('0059', 'Исправление КП запрашивает только сотрудник', EXISTS (
    SELECT 1 FROM fn WHERE name = 'request_supplier_quote_revision' AND body LIKE '%IS NOT TRUE%')),
  ('0060', 'Приглашения владельцев видит только админ', (
    SELECT count(*) = 3 FROM pol WHERE tablename = 'outbox'
      AND policyname IN ('outbox_select_staff', 'outbox_insert_staff', 'outbox_update_staff')
      AND body LIKE '%company_owner_invite%')),
  ('0061', 'Поставщик не видит документы покупателя', EXISTS (
    SELECT 1 FROM pol WHERE policyname = 'documents_select_via_order' AND body LIKE '%buyer_company_id%')),
  ('0062', 'Комиссия 10–15%, стандарт 15%', (
    SELECT count(*) = 2 FROM fn WHERE name IN ('guard_plan_line_commission', 'update_plan_line_commission')
      AND body LIKE '%commission_pct < 10%') AND EXISTS (
    SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'plan_lines'
      AND column_name = 'commission_pct' AND column_default LIKE '%15%')),
  ('0063', 'Планы закупки покупателя без себестоимости', EXISTS (
    SELECT 1 FROM fn WHERE name = 'get_buyer_plans') AND EXISTS (
    SELECT 1 FROM fn WHERE name = 'approve_plan' AND returns = 'void') AND EXISTS (
    SELECT 1 FROM fn WHERE name = 'request_plan_change' AND body LIKE '%get_buyer_plans%') AND EXISTS (
    SELECT 1 FROM pol WHERE policyname = 'plans_select_via_request' AND body NOT LIKE '%request_id%')),
  ('0064', 'Документы только активной компании покупателя', EXISTS (
    SELECT 1 FROM pol WHERE policyname = 'documents_select_via_order' AND body LIKE '%refund_confirmation%')),
  ('0065', 'Новый план с комиссией 15% сохраняется', EXISTS (
    SELECT 1 FROM fn WHERE name = 'guard_plan_line_contract' AND body LIKE '%commission_pct < 10%')),
  ('журнал', 'Есть журнал Drizzle (если да - сначала сверить его)',
    to_regclass('drizzle.__drizzle_migrations') IS NOT NULL)
) AS t(migration, what, applied)
ORDER BY migration;
