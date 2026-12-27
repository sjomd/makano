-- Supabase default privileges can grant function execution directly to anon.
-- Keep stay-management helpers and RPCs callable only by authenticated users.

REVOKE ALL ON FUNCTION public.can_manage_stays() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_create_stay(jsonb, integer[], integer[]) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_update_stay(integer, jsonb, integer[], integer[]) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.can_manage_stays() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_create_stay(jsonb, integer[], integer[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_update_stay(integer, jsonb, integer[], integer[]) TO authenticated;
