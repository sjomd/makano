create or replace function public.admin_update_user_role(p_user_id uuid, p_role text)
returns jsonb language plpgsql security definer set search_path = ''
as $function$
declare
  v_actor public.profiles%rowtype;
  v_target public.profiles%rowtype;
  v_allowed_roles text[] := array['customer','admin','developer','blogger','support','demo'];
  v_active_owners bigint;
begin
  select * into v_actor from public.profiles where id = (select auth.uid()) and is_active is true;
  if not found then raise exception 'دسترسی غیرمجاز.'; end if;
  select * into v_target from public.profiles where id = p_user_id for update;
  if not found then raise exception 'کاربر پیدا نشد.'; end if;
  if p_user_id = v_actor.id then raise exception 'امکان تغییر نقش حساب خودتان وجود ندارد.'; end if;
  if p_role is null then raise exception 'نقش انتخاب‌شده معتبر نیست.'; end if;
  if v_actor.role = 'owner' then
    if not (p_role = any(v_allowed_roles || array['owner'])) then raise exception 'نقش انتخاب‌شده معتبر نیست.'; end if;
  elsif v_actor.role = 'admin' and v_actor.can_manage_roles then
    if v_target.role in ('owner','admin') or p_role in ('owner','admin') then raise exception 'مدیر مجاز به تغییر نقش مدیران ارشد نیست.'; end if;
    if not (p_role = any(v_allowed_roles)) then raise exception 'نقش انتخاب‌شده معتبر نیست.'; end if;
  else raise exception 'شما اجازه تغییر نقش کاربران را ندارید.';
  end if;
  if v_target.role = 'owner' and p_role <> 'owner' then
    select count(*) into v_active_owners from public.profiles where role = 'owner' and is_active is true;
    if v_active_owners <= 1 then raise exception 'حداقل یک مالک فعال باید در سیستم باقی بماند.'; end if;
  end if;
  update public.profiles set role = p_role,
    can_manage_users = case when p_role = 'admin' then can_manage_users else false end,
    can_manage_roles = case when p_role = 'admin' then can_manage_roles else false end,
    updated_at = now()
  where id = p_user_id;
  return jsonb_build_object('success', true, 'user_id', p_user_id, 'role', p_role);
end;
$function$;
