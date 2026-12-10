create or replace function public.get_my_transactions()
returns table (
  id uuid, booking_id bigint, booking_code text, stay_id integer,
  stay_title text, amount bigint, provider text, status text,
  payment_reference text, failure_reason text, created_at timestamptz,
  completed_at timestamptz, check_in date, check_out date
)
language plpgsql stable security definer set search_path = ''
as $function$
declare v_user_id uuid := auth.uid();
begin
  if v_user_id is null then raise exception 'ابتدا وارد حساب کاربری شوید.'; end if;
  return query
  select pa.id, pa.booking_id, b.booking_code, b.stay_id, s.title::text,
    pa.amount, pa.provider, pa.status, pa.payment_reference, pa.failure_reason,
    pa.created_at, pa.completed_at, b.check_in, b.check_out
  from public.payment_attempts pa
  join public.bookings b on b.id = pa.booking_id
  join public.stays s on s.id = b.stay_id
  where pa.user_id = v_user_id
  order by pa.created_at desc, pa.id desc;
end;
$function$;

create or replace function public.get_admin_transactions()
returns table (
  id uuid, booking_id bigint, booking_code text, stay_id integer,
  stay_title text, user_id uuid, customer_name text, customer_phone text,
  amount bigint, provider text, status text, payment_reference text,
  failure_reason text, created_at timestamptz, completed_at timestamptz,
  check_in date, check_out date
)
language plpgsql stable security definer set search_path = ''
as $function$
begin
  if not public.can_manage_stays() then raise exception 'شما دسترسی مشاهده تراکنش‌ها را ندارید.'; end if;
  return query
  select pa.id, pa.booking_id, b.booking_code, b.stay_id, s.title::text,
    pa.user_id, coalesce(nullif(btrim(p.full_name), ''), 'کاربر مکانو')::text,
    p.phone, pa.amount, pa.provider, pa.status, pa.payment_reference,
    pa.failure_reason, pa.created_at, pa.completed_at, b.check_in, b.check_out
  from public.payment_attempts pa
  join public.bookings b on b.id = pa.booking_id
  join public.stays s on s.id = b.stay_id
  left join public.profiles p on p.id = pa.user_id
  order by pa.created_at desc, pa.id desc;
end;
$function$;

create or replace function public.get_admin_customers()
returns table (
  id uuid, full_name text, phone text, is_active boolean, created_at timestamptz,
  bookings_count bigint, transactions_count bigint, successful_payments_count bigint,
  total_paid_amount numeric, last_payment_at timestamptz
)
language plpgsql stable security definer set search_path = ''
as $function$
begin
  if not public.can_manage_stays() then raise exception 'شما دسترسی مشاهده مشتریان را ندارید.'; end if;
  return query
  select p.id, coalesce(nullif(btrim(p.full_name), ''), 'بدون نام')::text,
    p.phone, p.is_active, p.created_at,
    (select count(*) from public.bookings b where b.user_id = p.id),
    (select count(*) from public.payment_attempts pa where pa.user_id = p.id),
    (select count(*) from public.payment_attempts pa where pa.user_id = p.id and pa.status = 'succeeded'),
    coalesce((select sum(pa.amount) from public.payment_attempts pa where pa.user_id = p.id and pa.status = 'succeeded'), 0),
    (select max(pa.completed_at) from public.payment_attempts pa where pa.user_id = p.id and pa.status = 'succeeded')
  from public.profiles p
  where p.role = 'customer'
  order by p.created_at desc, p.id;
end;
$function$;

revoke all on function public.get_my_transactions() from public, anon;
revoke all on function public.get_admin_transactions() from public, anon, authenticated;
revoke all on function public.get_admin_customers() from public, anon, authenticated;
grant execute on function public.get_my_transactions() to authenticated;
grant execute on function public.get_admin_transactions() to authenticated;
grant execute on function public.get_admin_customers() to authenticated;
