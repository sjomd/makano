alter table public.profiles
  add column if not exists can_manage_users boolean not null default false,
  add column if not exists can_manage_roles boolean not null default false;

create or replace function public.get_admin_user_directory()
returns table (
  id uuid, email text, full_name text, phone text, role text, is_active boolean,
  can_manage_users boolean, can_manage_roles boolean, created_at timestamptz,
  bookings_count bigint, transactions_count bigint, successful_payments_count bigint,
  total_paid_amount numeric, last_payment_at timestamptz
)
language plpgsql stable security definer set search_path = ''
as $function$
declare v_actor public.profiles%rowtype;
begin
  select * into v_actor from public.profiles
  where id = (select auth.uid()) and is_active is true;
  if not found or not (v_actor.role = 'owner' or (v_actor.role = 'admin' and (v_actor.can_manage_users or v_actor.can_manage_roles))) then
    raise exception 'شما اجازه مشاهده فهرست کاربران را ندارید.';
  end if;

  return query
  select p.id, u.email::text,
    coalesce(nullif(btrim(p.full_name), ''), 'بدون نام')::text,
    p.phone, p.role, p.is_active,
    (p.role = 'owner' or p.can_manage_users),
    (p.role = 'owner' or p.can_manage_roles),
    p.created_at,
    (select count(*) from public.bookings b where b.user_id = p.id),
    (select count(*) from public.payment_attempts pa where pa.user_id = p.id),
    (select count(*) from public.payment_attempts pa where pa.user_id = p.id and pa.status = 'succeeded'),
    coalesce((select sum(pa.amount) from public.payment_attempts pa where pa.user_id = p.id and pa.status = 'succeeded'), 0),
    (select max(pa.completed_at) from public.payment_attempts pa where pa.user_id = p.id and pa.status = 'succeeded')
  from public.profiles p join auth.users u on u.id = p.id
  order by case p.role when 'owner' then 1 when 'admin' then 2 when 'developer' then 3 when 'blogger' then 4 else 5 end, p.created_at desc;
end;
$function$;

create or replace function public.admin_update_user_role(p_user_id uuid, p_role text)
returns jsonb language plpgsql security definer set search_path = ''
as $function$
declare
  v_actor public.profiles%rowtype;
  v_target public.profiles%rowtype;
  v_allowed_roles text[] := array['customer','admin','developer','blogger','support','demo'];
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
  else
    raise exception 'شما اجازه تغییر نقش کاربران را ندارید.';
  end if;

  update public.profiles set role = p_role,
    can_manage_users = case when p_role = 'admin' then can_manage_users else false end,
    can_manage_roles = case when p_role = 'admin' then can_manage_roles else false end,
    updated_at = now()
  where id = p_user_id;
  return jsonb_build_object('success', true, 'user_id', p_user_id, 'role', p_role);
end;
$function$;

create or replace function public.admin_set_user_active(p_user_id uuid, p_is_active boolean)
returns jsonb language plpgsql security definer set search_path = ''
as $function$
declare
  v_actor public.profiles%rowtype;
  v_target public.profiles%rowtype;
  v_active_owners bigint;
begin
  select * into v_actor from public.profiles where id = (select auth.uid()) and is_active is true;
  if not found then raise exception 'دسترسی غیرمجاز.'; end if;
  if p_user_id = v_actor.id then raise exception 'امکان غیرفعال‌سازی حساب خودتان وجود ندارد.'; end if;
  if p_is_active is null then raise exception 'وضعیت انتخاب‌شده معتبر نیست.'; end if;
  select * into v_target from public.profiles where id = p_user_id for update;
  if not found then raise exception 'کاربر پیدا نشد.'; end if;

  if v_actor.role = 'owner' then
    null;
  elsif v_actor.role = 'admin' and v_actor.can_manage_users then
    if v_target.role <> 'customer' then raise exception 'مدیر فقط می‌تواند حساب مشتریان را فعال یا غیرفعال کند.'; end if;
  else
    raise exception 'شما اجازه مدیریت وضعیت کاربران را ندارید.';
  end if;

  if v_target.role = 'owner' and p_is_active is false then
    select count(*) into v_active_owners from public.profiles where role = 'owner' and is_active is true;
    if v_active_owners <= 1 then raise exception 'حداقل یک مالک فعال باید در سیستم باقی بماند.'; end if;
  end if;

  update public.profiles set is_active = p_is_active, updated_at = now() where id = p_user_id;
  return jsonb_build_object('success', true, 'user_id', p_user_id, 'is_active', p_is_active);
end;
$function$;

create or replace function public.admin_update_user_permissions(p_user_id uuid, p_can_manage_users boolean, p_can_manage_roles boolean)
returns jsonb language plpgsql security definer set search_path = ''
as $function$
declare
  v_actor public.profiles%rowtype;
  v_target public.profiles%rowtype;
begin
  select * into v_actor from public.profiles where id = (select auth.uid()) and role = 'owner' and is_active is true;
  if not found then raise exception 'تنها مالک فعال می‌تواند سطح دسترسی مدیران را تنظیم کند.'; end if;
  if p_user_id = v_actor.id then raise exception 'سطح دسترسی مالک قابل تغییر نیست.'; end if;
  select * into v_target from public.profiles where id = p_user_id for update;
  if not found or v_target.role <> 'admin' then raise exception 'سطح دسترسی فقط برای حساب‌های دارای نقش مدیر قابل تنظیم است.'; end if;
  update public.profiles set can_manage_users = coalesce(p_can_manage_users, false),
    can_manage_roles = coalesce(p_can_manage_roles, false), updated_at = now()
  where id = p_user_id;
  return jsonb_build_object('success', true, 'user_id', p_user_id,
    'can_manage_users', coalesce(p_can_manage_users, false),
    'can_manage_roles', coalesce(p_can_manage_roles, false));
end;
$function$;

revoke all on function public.get_admin_user_directory() from public, anon, authenticated;
revoke all on function public.admin_update_user_role(uuid, text) from public, anon, authenticated;
revoke all on function public.admin_set_user_active(uuid, boolean) from public, anon, authenticated;
revoke all on function public.admin_update_user_permissions(uuid, boolean, boolean) from public, anon, authenticated;
grant execute on function public.get_admin_user_directory() to authenticated;
grant execute on function public.admin_update_user_role(uuid, text) to authenticated;
grant execute on function public.admin_set_user_active(uuid, boolean) to authenticated;
grant execute on function public.admin_update_user_permissions(uuid, boolean, boolean) to authenticated;
