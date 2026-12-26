-- Первый заказ вручную: сотрудник QAJET действует за участника без кабинета.
--
-- 1. create_request_for_company - заявка клиента, который написал в WhatsApp.
--    До этого заявку создавал только сам покупатель, и первый заказ упирался в
--    регистрацию. Автор заявки - сотрудник: подмены автора нет, а план по-прежнему
--    утверждает покупатель.
-- 2. confirm_delivery_for_supplier - доставка поставщика, который отвечает по
--    ссылке. Подтвердить её мог только пользователь компании-поставщика, и заказ
--    навсегда оставался в стадии «Отправлен». Основание обязательно и хранится.
--    Если у поставщика есть активный пользователь, который хоть раз входил,
--    подтверждает он сам: правило «доставку подтверждает поставщик» остаётся.
-- 3. get_order_deliveries - состояние подтверждений для экрана консьержа.
--
-- Все три функции SECURITY DEFINER: у персонала намеренно нет политик INSERT на
-- requests и order_supplier_deliveries, а признак «входил в кабинет» лежит в
-- auth.users. Проверка роли - внутри тела, EXECUTE только у authenticated.
ALTER TABLE "order_supplier_deliveries" ADD COLUMN "basis_note" text;--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.guard_order_actor()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $$
DECLARE
  v_role public.user_role;
  v_buyer boolean;
  v_supplier boolean;
  v_limit bigint;
  v_plan public.plans;
  v_repoint boolean;
  v_free text[];
BEGIN
  IF current_setting('role', true) NOT IN ('authenticated', 'anon') THEN
    RETURN NEW;
  END IF;

  SELECT u.role, u.approval_limit_kzt INTO v_role, v_limit
  FROM public.users u WHERE u.id = auth.uid() AND u.is_active;
  IF v_role IS NULL THEN RAISE EXCEPTION 'Профиль недоступен'; END IF;

  v_buyer := v_role IN ('owner', 'manager') AND EXISTS (
    SELECT 1 FROM public.users u
    JOIN public.companies c ON c.id = u.company_id
    JOIN public.requests r ON r.buyer_company_id = c.id
    WHERE u.id = auth.uid() AND c.type = 'buyer' AND c.is_active AND r.id = OLD.request_id
  );
  v_supplier := v_role IN ('owner', 'manager') AND EXISTS (
    SELECT 1 FROM public.users u
    JOIN public.companies c ON c.id = u.company_id
    JOIN public.plan_lines pl ON pl.supplier_company_id = c.id
    WHERE u.id = auth.uid() AND c.type = 'supplier' AND c.is_active AND pl.plan_id = OLD.approved_plan_id
  );

  -- Покупатель может перенаправить указатель плана (select_order_plan), и только
  -- так: до утверждения, на предложенный план ТОЙ ЖЕ заявки, без смены стадии.
  -- Условие лежит здесь, а не во флаге сессии: флаг, выставляемый RPC, подделал бы
  -- любой, кто умеет выполнить SQL, а инвариант в самом сторожа подделать нельзя.
  v_repoint := v_buyer
    AND OLD.state = NEW.state
    AND OLD.state IN ('plan_proposed', 'awaiting_internal_approval')
    AND NEW.approved_plan_id IS DISTINCT FROM OLD.approved_plan_id
    AND EXISTS (
      SELECT 1 FROM public.plans p
      WHERE p.id = NEW.approved_plan_id
        AND p.request_id = OLD.request_id
        AND p.status = 'proposed'
    );
  v_free := CASE WHEN v_repoint THEN ARRAY['approved_plan_id'] ELSE ARRAY[]::text[] END;
  IF NEW.request_id IS DISTINCT FROM OLD.request_id THEN
    RAISE EXCEPTION 'Нельзя заменить заявку заказа';
  END IF;
  IF v_supplier AND (to_jsonb(NEW) - ARRAY['state', 'updated_at']) IS DISTINCT FROM
    (to_jsonb(OLD) - ARRAY['state', 'updated_at']) THEN
    RAISE EXCEPTION 'Поставщик может только подтвердить доставку';
  END IF;
  IF v_buyer AND (to_jsonb(NEW) - (ARRAY['state', 'accepted_at', 'closed_at', 'settlement',
    'settlement_amount_kzt', 'final_cost_kzt', 'updated_at'] || v_free)) IS DISTINCT FROM
    (to_jsonb(OLD) - (ARRAY['state', 'accepted_at', 'closed_at', 'settlement',
    'settlement_amount_kzt', 'final_cost_kzt', 'updated_at'] || v_free)) THEN
    RAISE EXCEPTION 'Покупатель не может менять внутренние поля заказа';
  END IF;

  -- Закрытый и отменённый заказы неизменяемы для любой сессии PostgREST.
  IF OLD.state IN ('closed', 'cancelled')
    AND (to_jsonb(NEW) - 'updated_at') IS DISTINCT FROM (to_jsonb(OLD) - 'updated_at') THEN
    RAISE EXCEPTION 'Закрытый или отменённый заказ не меняется';
  END IF;

  -- Даты приёмки и закрытия проставляет система: покупатель и сотрудник не
  -- выбирают их сами, иначе можно подделать срок приёмки или закрытия.
  IF NEW.accepted_at IS DISTINCT FROM OLD.accepted_at
    AND (NEW.accepted_at IS NULL OR abs(extract(epoch FROM (NEW.accepted_at - now()))) > 600) THEN
    RAISE EXCEPTION 'Дату приёмки проставляет система';
  END IF;
  IF NEW.closed_at IS DISTINCT FROM OLD.closed_at
    AND (NEW.closed_at IS NULL OR abs(extract(epoch FROM (NEW.closed_at - now()))) > 600) THEN
    RAISE EXCEPTION 'Дату закрытия проставляет система';
  END IF;

  -- Сотрудник может менять только то, что меняют RPC переходов и назначений.
  -- Раньше при OLD.state = NEW.state проверка выходила сразу, и любое поле
  -- (в том числе сверку) можно было переписать прямым PATCH без следа в аудите.
  IF v_role IN ('concierge', 'admin') THEN
    IF (to_jsonb(NEW) - ARRAY['state', 'updated_at', 'concierge_user_id', 'approved_plan_id',
        'accepted_at', 'closed_at', 'settlement', 'settlement_amount_kzt', 'final_cost_kzt'])
      IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['state', 'updated_at', 'concierge_user_id', 'approved_plan_id',
        'accepted_at', 'closed_at', 'settlement', 'settlement_amount_kzt', 'final_cost_kzt']) THEN
      RAISE EXCEPTION 'Служебные поля заказа менять нельзя';
    END IF;
    IF OLD.state = NEW.state
      AND (to_jsonb(NEW) - ARRAY['updated_at', 'concierge_user_id', 'approved_plan_id'])
        IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['updated_at', 'concierge_user_id', 'approved_plan_id']) THEN
      RAISE EXCEPTION 'Сверка и даты заказа меняются только переходом стадии';
    END IF;
  END IF;

  IF OLD.state = NEW.state THEN
    IF v_buyer AND (to_jsonb(NEW) - (ARRAY['updated_at'] || v_free))
      IS DISTINCT FROM (to_jsonb(OLD) - (ARRAY['updated_at'] || v_free)) THEN
      RAISE EXCEPTION 'Финансовые поля меняются только при завершении заказа';
    END IF;
    RETURN NEW;
  END IF;

  IF v_role IN ('concierge', 'admin') THEN
    -- Доставку подтверждает поставщик. Сотрудник закрывает стадию, только если сам
    -- записал подтверждение за поставщика без кабинета: такую строку создаёт одна
    -- confirm_delivery_for_supplier, политики INSERT для персонала у таблицы нет.
    IF OLD.state = 'shipped' AND NEW.state = 'delivered' AND NOT EXISTS (
      SELECT 1 FROM public.order_supplier_deliveries d
      WHERE d.order_id = NEW.id AND d.confirmed_by = auth.uid()
    ) THEN
      RAISE EXCEPTION 'Поставщик подтверждает доставку';
    ELSIF NEW.state IN ('plan_approved', 'awaiting_internal_approval')
      OR (OLD.state IN ('delivered', 'disputed') AND NEW.state = 'accepted') THEN
      RAISE EXCEPTION 'Этот переход выполняет другой участник процесса';
    END IF;
  ELSIF v_buyer THEN
    IF NOT ((OLD.state, NEW.state) IN (
      ('plan_proposed', 'plan_approved'),
      ('plan_proposed', 'awaiting_internal_approval'),
      ('awaiting_internal_approval', 'plan_approved'),
      ('rfq_sent', 'cancelled'),
      ('plan_proposed', 'cancelled'),
      ('awaiting_internal_approval', 'cancelled'),
      ('delivered', 'accepted'),
      ('delivered', 'disputed'),
      ('disputed', 'accepted'),
      ('accepted', 'closed')
    )) THEN
      RAISE EXCEPTION 'Покупатель не может выполнить этот переход';
    END IF;
  ELSIF v_supplier THEN
    IF (OLD.state, NEW.state) <> ('shipped', 'delivered') THEN
      RAISE EXCEPTION 'Поставщик может только подтвердить доставку';
    END IF;
  ELSE
    RAISE EXCEPTION 'Роль не может менять стадии заказа';
  END IF;

  SELECT * INTO v_plan FROM public.plans WHERE id = NEW.approved_plan_id;
  IF NEW.state = 'plan_approved' THEN
    IF EXISTS (SELECT 1 FROM public.permissions WHERE user_id = auth.uid()
      AND key = 'can_approve_plan' AND value <> 'true'::jsonb) THEN
      RAISE EXCEPTION 'Право утверждать планы отозвано';
    END IF;
    IF v_plan.status IS DISTINCT FROM 'approved' OR v_plan.request_id IS DISTINCT FROM NEW.request_id THEN
      RAISE EXCEPTION 'Сначала утвердите актуальный план';
    END IF;
    IF v_role = 'manager' AND v_plan.total_kzt > coalesce(v_limit, 0) THEN
      RAISE EXCEPTION 'Сумма превышает лимит менеджера';
    END IF;
  END IF;

  IF NEW.state IN ('suppliers_paid', 'in_production', 'shipped', 'delivered', 'accepted', 'closed') THEN
    IF v_plan.id IS NULL OR v_plan.status IS DISTINCT FROM 'approved'
      OR NOT EXISTS (SELECT 1 FROM public.plan_lines pl WHERE pl.plan_id = v_plan.id)
      OR EXISTS (
        SELECT 1 FROM (SELECT DISTINCT supplier_company_id FROM public.plan_lines WHERE plan_id = v_plan.id) required
        WHERE NOT EXISTS (
          SELECT 1 FROM public.supplier_payouts sp
          WHERE sp.order_id = NEW.id AND sp.supplier_company_id = required.supplier_company_id AND sp.status = 'paid'
        )
      ) THEN
      RAISE EXCEPTION 'До исполнения нужны утверждённый план и подтверждённые выплаты поставщикам';
    END IF;
  END IF;

  IF NEW.state = 'delivered' AND (
    (v_supplier AND NOT EXISTS (SELECT 1 FROM public.order_supplier_deliveries d
      WHERE d.order_id = NEW.id AND d.supplier_company_id = public.current_company_id()))
    OR EXISTS (
      SELECT 1 FROM (SELECT DISTINCT supplier_company_id FROM public.plan_lines WHERE plan_id = v_plan.id) required
      WHERE NOT EXISTS (SELECT 1 FROM public.order_supplier_deliveries d
        WHERE d.order_id = NEW.id AND d.supplier_company_id = required.supplier_company_id)
    )
  ) THEN
    RAISE EXCEPTION 'Доставку должны подтвердить все поставщики плана';
  END IF;

  IF NEW.state = 'closed' THEN
    IF v_plan.id IS NULL OR NEW.settlement IS NULL OR NEW.settlement_amount_kzt IS NULL
      OR (NEW.settlement = 'refund' AND NEW.settlement_amount_kzt >= 0)
      OR (NEW.settlement = 'surcharge' AND NEW.settlement_amount_kzt <= 0)
      OR (NEW.settlement = 'exact' AND NEW.settlement_amount_kzt <> 0)
      OR NEW.final_cost_kzt IS DISTINCT FROM (v_plan.total_kzt + NEW.settlement_amount_kzt)
      OR NEW.final_cost_kzt < 0 THEN
      RAISE EXCEPTION 'Некорректные суммы сверки';
    END IF;
  ELSIF (NEW.settlement, NEW.settlement_amount_kzt, NEW.final_cost_kzt, NEW.closed_at)
    IS DISTINCT FROM (OLD.settlement, OLD.settlement_amount_kzt, OLD.final_cost_kzt, OLD.closed_at) THEN
    RAISE EXCEPTION 'Сверка доступна только при завершении заказа';
  END IF;
  RETURN NEW;
END;
$$;--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.create_request_for_company(p_buyer_company_id uuid, p_title text, p_raw_text text, p_deadline_date date, p_budget_kzt bigint, p_delivery_address text, p_city text, p_items jsonb, p_submission_key uuid DEFAULT NULL)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_request_id uuid;
  v_existing public.requests;
  v_item record;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.users u
    WHERE u.id = auth.uid() AND u.is_active AND u.role IN ('concierge', 'admin')
  ) THEN
    RAISE EXCEPTION 'Только сотрудник QAJET может создать заявку за клиента';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.companies c
    WHERE c.id = p_buyer_company_id AND c.type = 'buyer' AND c.is_active
  ) THEN
    RAISE EXCEPTION 'Компания-покупатель не найдена или отключена';
  END IF;
  IF nullif(trim(p_title), '') IS NULL OR p_items IS NULL
    OR jsonb_typeof(p_items) IS DISTINCT FROM 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Заявка должна содержать название и хотя бы одну позицию';
  END IF;
  IF p_budget_kzt IS NOT NULL AND p_budget_kzt < 0 THEN
    RAISE EXCEPTION 'Бюджет не может быть отрицательным';
  END IF;

  -- Повтор той же формы возвращает созданную заявку (как create_request_with_items).
  -- ON CONFLICT ждёт параллельную отправку с тем же ключом и не заводит вторую.
  INSERT INTO public.requests(
    buyer_company_id, created_by, title, raw_text, deadline_date,
    budget_kzt, delivery_address, city, status, submission_key
  ) VALUES (
    p_buyer_company_id, auth.uid(), trim(p_title), coalesce(p_raw_text, ''), p_deadline_date,
    p_budget_kzt, nullif(trim(p_delivery_address), ''), nullif(trim(p_city), ''), 'submitted',
    p_submission_key
  )
  ON CONFLICT (created_by, submission_key) WHERE submission_key IS NOT NULL DO NOTHING
  RETURNING id INTO v_request_id;
  IF v_request_id IS NULL THEN
    SELECT * INTO v_existing FROM public.requests r
    WHERE r.created_by = auth.uid() AND r.submission_key = p_submission_key;
    IF v_existing.buyer_company_id IS DISTINCT FROM p_buyer_company_id THEN
      RAISE EXCEPTION 'Эта форма уже отправлена для другой компании';
    END IF;
    RETURN v_existing.id;
  END IF;

  FOR v_item IN SELECT * FROM jsonb_to_recordset(p_items) AS x(
    name text, category text, qty integer, unit text, specs jsonb, required_capabilities text[]
  ) LOOP
    IF nullif(trim(v_item.name), '') IS NULL OR nullif(trim(v_item.category), '') IS NULL
      OR nullif(trim(v_item.unit), '') IS NULL OR v_item.qty IS NULL OR v_item.qty <= 0 THEN
      RAISE EXCEPTION 'Позиция заявки указана некорректно';
    END IF;
    INSERT INTO public.request_items(
      request_id, name, category, qty, unit, specs, required_capabilities
    ) VALUES (
      v_request_id, trim(v_item.name), trim(v_item.category), v_item.qty,
      trim(v_item.unit), coalesce(v_item.specs, '{}'::jsonb), coalesce(v_item.required_capabilities, '{}'::text[])
    );
  END LOOP;
  RETURN v_request_id;
END;
$function$;--> statement-breakpoint
REVOKE ALL ON FUNCTION public.create_request_for_company(uuid, text, text, date, bigint, text, text, jsonb, uuid) FROM PUBLIC, anon;--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.create_request_for_company(uuid, text, text, date, bigint, text, text, jsonb, uuid) TO authenticated;--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.confirm_delivery_for_supplier(p_order_id uuid, p_supplier_company_id uuid, p_basis text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_order public.orders;
  v_basis text := nullif(trim(p_basis), '');
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.users u
    WHERE u.id = auth.uid() AND u.is_active AND u.role IN ('concierge', 'admin')
  ) THEN
    RAISE EXCEPTION 'Только сотрудник QAJET может подтвердить доставку за поставщика';
  END IF;
  IF v_basis IS NULL OR length(v_basis) > 500 THEN
    RAISE EXCEPTION 'Укажите основание подтверждения, до 500 символов';
  END IF;

  SELECT * INTO v_order FROM public.orders o WHERE o.id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Заказ не найден';
  END IF;
  IF v_order.state = 'delivered' THEN
    RETURN true;
  END IF;
  IF v_order.state <> 'shipped' THEN
    RAISE EXCEPTION 'Подтвердить доставку можно только для отправленного заказа';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.plan_lines pl
    WHERE pl.plan_id = v_order.approved_plan_id AND pl.supplier_company_id = p_supplier_company_id
  ) THEN
    RAISE EXCEPTION 'Этого поставщика нет в плане заказа';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.users u JOIN auth.users a ON a.id = u.id
    WHERE u.company_id = p_supplier_company_id AND u.is_active AND a.last_sign_in_at IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'У поставщика есть рабочий кабинет: он подтверждает доставку сам';
  END IF;

  INSERT INTO public.order_supplier_deliveries(order_id, supplier_company_id, confirmed_by, basis_note)
    VALUES (p_order_id, p_supplier_company_id, auth.uid(), v_basis)
  ON CONFLICT (order_id, supplier_company_id) DO NOTHING;

  IF NOT EXISTS (
    SELECT 1 FROM public.plan_lines pl
    WHERE pl.plan_id = v_order.approved_plan_id
      AND NOT EXISTS (
        SELECT 1 FROM public.order_supplier_deliveries d
        WHERE d.order_id = p_order_id AND d.supplier_company_id = pl.supplier_company_id
      )
  ) THEN
    UPDATE public.orders SET state = 'delivered' WHERE id = p_order_id AND state = 'shipped';
    RETURN true;
  END IF;
  RETURN false;
END;
$function$;--> statement-breakpoint
REVOKE ALL ON FUNCTION public.confirm_delivery_for_supplier(uuid, uuid, text) FROM PUBLIC, anon;--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.confirm_delivery_for_supplier(uuid, uuid, text) TO authenticated;--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.get_order_deliveries(p_order_id uuid)
 RETURNS TABLE (
   supplier_company_id uuid,
   supplier_name text,
   has_account boolean,
   confirmed_at timestamptz,
   basis_note text
 )
 LANGUAGE sql
 STABLE
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT c.id, c.name,
    EXISTS (
      SELECT 1 FROM public.users u JOIN auth.users a ON a.id = u.id
      WHERE u.company_id = c.id AND u.is_active AND a.last_sign_in_at IS NOT NULL
    ),
    d.confirmed_at, d.basis_note
  FROM public.orders o
  JOIN (SELECT DISTINCT pl.plan_id, pl.supplier_company_id FROM public.plan_lines pl) s
    ON s.plan_id = o.approved_plan_id
  JOIN public.companies c ON c.id = s.supplier_company_id
  LEFT JOIN public.order_supplier_deliveries d
    ON d.order_id = o.id AND d.supplier_company_id = c.id
  WHERE o.id = p_order_id
    AND EXISTS (
      SELECT 1 FROM public.users me
      WHERE me.id = auth.uid() AND me.is_active AND me.role IN ('concierge', 'admin')
    )
  ORDER BY c.name;
$function$;--> statement-breakpoint
REVOKE ALL ON FUNCTION public.get_order_deliveries(uuid) FROM PUBLIC, anon;--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.get_order_deliveries(uuid) TO authenticated;
