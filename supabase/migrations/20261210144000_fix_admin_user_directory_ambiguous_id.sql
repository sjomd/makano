create or replace function public.get_admin_user_directory()
returns table(
  id uuid,
  email text,
  full_name text,
  phone text,
  role text,
  is_active boolean,
  can_manage_users boolean,
  can_manage_roles boolean,
  created_at timestamptz,
  bookings_count bigint,
  transactions_count bigint,
  successful_payments_count bigint,
  total_paid_amount numeric,
  last_payment_at timestamptz
)
language plpgsql
stable
security definer
set search_path to ''
as $function$
declare
  v_actor public.profiles%rowtype;
begin
  select *
  into v_actor
  from public.profiles p
  where p.id = (select auth.uid())
    and p.is_active is true;

  if not found or not (
    v_actor.role = 'owner'
    or (v_actor.role = 'admin' and (v_actor.can_manage_users or v_actor.can_manage_roles))
  ) then
    raise exception 'شما اجازه مشاهده فهرست کاربران را ندارید.';
  end if;

  return query
  select
    p.id,
    u.email::text,
    coalesce(nullif(btrim(p.full_name), ''), 'بدون نام')::text,
    p.phone,
    p.role,
    p.is_active,
    (p.role = 'owner' or p.can_manage_users),
    (p.role = 'owner' or p.can_manage_roles),
    p.created_at,
    (select count(*) from public.bookings b where b.user_id = p.id),
    (select count(*) from public.payment_attempts pa where pa.user_id = p.id),
    (select count(*) from public.payment_attempts pa where pa.user_id = p.id and pa.status = 'succeeded'),
    coalesce((select sum(pa.amount) from public.payment_attempts pa where pa.user_id = p.id and pa.status = 'succeeded'), 0),
    (select max(pa.completed_at) from public.payment_attempts pa where pa.user_id = p.id and pa.status = 'succeeded')
  from public.profiles p
  join auth.users u on u.id = p.id
  order by
    case p.role when 'owner' then 1 when 'admin' then 2 when 'developer' then 3 when 'blogger' then 4 else 5 end,
    p.created_at desc;
end;
$function$;

revoke all on function public.get_admin_user_directory() from public, anon;
grant execute on function public.get_admin_user_directory() to authenticated;
