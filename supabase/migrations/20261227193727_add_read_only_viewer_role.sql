-- Add a dedicated read-only dashboard role.
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check CHECK (role = ANY (ARRAY['customer','admin','owner','support','blogger','developer','demo','viewer']::text[]));

CREATE OR REPLACE FUNCTION public.is_read_only_viewer()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
 SELECT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id=(SELECT auth.uid()) AND p.role='viewer' AND p.is_active IS TRUE);
$$;
REVOKE ALL ON FUNCTION public.is_read_only_viewer() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_read_only_viewer() TO authenticated;

CREATE OR REPLACE FUNCTION public.reject_read_only_viewer_mutation()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
 IF public.is_read_only_viewer() THEN
  RAISE EXCEPTION 'شما مجاز به انجام این عملیات نیستید.' USING ERRCODE='42501';
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.reject_read_only_viewer_mutation() FROM PUBLIC, anon, authenticated;

DO $$
DECLARE item record;
BEGIN
 FOR item IN SELECT n.nspname,c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
  WHERE n.nspname='public' AND c.relkind IN ('r','p') AND c.relname<>'schema_migrations'
 LOOP
  EXECUTE format('DROP TRIGGER IF EXISTS block_viewer_mutations ON %I.%I',item.nspname,item.relname);
  EXECUTE format('CREATE TRIGGER block_viewer_mutations BEFORE INSERT OR UPDATE OR DELETE ON %I.%I FOR EACH ROW EXECUTE FUNCTION public.reject_read_only_viewer_mutation()',item.nspname,item.relname);
 END LOOP;
END;
$$;

DROP POLICY IF EXISTS "Viewers can read dashboard profiles" ON public.profiles;
CREATE POLICY "Viewers can read dashboard profiles" ON public.profiles FOR SELECT TO authenticated USING (public.is_read_only_viewer());
DROP POLICY IF EXISTS "Viewers can read dashboard bookings" ON public.bookings;
CREATE POLICY "Viewers can read dashboard bookings" ON public.bookings FOR SELECT TO authenticated USING (public.is_read_only_viewer());
DROP POLICY IF EXISTS "Viewers can read dashboard tasks" ON public.tasks;
CREATE POLICY "Viewers can read dashboard tasks" ON public.tasks FOR SELECT TO authenticated USING (public.is_read_only_viewer());
DROP POLICY IF EXISTS "Viewers can read support tickets" ON public.support_tickets;
CREATE POLICY "Viewers can read support tickets" ON public.support_tickets FOR SELECT TO authenticated USING (public.is_read_only_viewer());
DROP POLICY IF EXISTS "Viewers can read support ticket messages" ON public.support_ticket_messages;
CREATE POLICY "Viewers can read support ticket messages" ON public.support_ticket_messages FOR SELECT TO authenticated USING (public.is_read_only_viewer());
DROP POLICY IF EXISTS "Viewers can read admin activity logs" ON public.admin_activity_logs;
CREATE POLICY "Viewers can read admin activity logs" ON public.admin_activity_logs FOR SELECT TO authenticated USING (public.is_read_only_viewer());
DROP POLICY IF EXISTS "Viewers can read all articles" ON public.articles;
CREATE POLICY "Viewers can read all articles" ON public.articles FOR SELECT TO authenticated USING (public.is_read_only_viewer());

DO $$
DECLARE definition text;
BEGIN
 SELECT pg_get_functiondef('public.admin_update_user_role(uuid,text)'::regprocedure) INTO definition;
 definition := replace(definition, 'array[''customer'',''admin'',''developer'',''blogger'',''support'',''demo'']', 'array[''customer'',''admin'',''developer'',''blogger'',''support'',''demo'',''viewer'']');
 EXECUTE definition;
END;
$$;

DO $$
DECLARE definition text; function_name text;
BEGIN
 FOREACH function_name IN ARRAY ARRAY['get_admin_customers()','get_admin_stay_reviews()','get_admin_transactions()']
 LOOP
  SELECT pg_get_functiondef(('public.'||function_name)::regprocedure) INTO definition;
  definition := replace(definition,'if not public.can_manage_stays() then','if not (public.can_manage_stays() or public.is_read_only_viewer()) then');
  EXECUTE definition;
 END LOOP;
 SELECT pg_get_functiondef('public.get_admin_support_tickets()'::regprocedure) INTO definition;
 definition := replace(definition,'if not public.is_active_support_staff() then','if not (public.is_active_support_staff() or public.is_read_only_viewer()) then');
 EXECUTE definition;
 SELECT pg_get_functiondef('public.get_admin_tasks()'::regprocedure) INTO definition;
 definition := replace(definition,'if not public.is_active_task_staff() then','if not (public.is_active_task_staff() or public.is_read_only_viewer()) then');
 definition := replace(definition,'where public.is_task_manager() or t.assigned_to = current_user_id;','where public.is_read_only_viewer() or public.is_task_manager() or t.assigned_to = current_user_id;');
 EXECUTE definition;
 SELECT pg_get_functiondef('public.get_task_team_members()'::regprocedure) INTO definition;
 definition := replace(definition,'if not public.is_task_manager() then','if not (public.is_task_manager() or public.is_read_only_viewer()) then');
 EXECUTE definition;
 SELECT pg_get_functiondef('public.get_admin_user_directory()'::regprocedure) INTO definition;
 definition := replace(definition,'v_actor.role = ''owner''','v_actor.role IN (''owner'', ''viewer'')');
 EXECUTE definition;
 IF to_regprocedure('public.get_support_ticket_detail(uuid)') IS NOT NULL THEN
  SELECT pg_get_functiondef('public.get_support_ticket_detail(uuid)'::regprocedure) INTO definition;
  definition := replace(definition,'public.is_active_support_staff()','(public.is_active_support_staff() OR public.is_read_only_viewer())');
  EXECUTE definition;
 END IF;
END;
$$;
