ALTER POLICY "time_entries_insert_own" ON "public"."time_entries"
WITH CHECK (
  (select public.current_role()) in ('concierge', 'admin')
  and user_id = (select auth.uid())
  and seconds > 0 and seconds <= 86400
  and source in ('auto', 'manual')
);
