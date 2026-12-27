create or replace function public.get_stay_unavailable_dates(p_stay_id integer)
returns table (check_in date, check_out date)
language sql
stable
security definer
set search_path = ''
as $$
  select b.check_in, b.check_out
  from public.bookings as b
  where b.stay_id = p_stay_id
    and b.status in ('paid', 'checked_in')
    and b.check_out > current_date
  order by b.check_in;
$$;

revoke all on function public.get_stay_unavailable_dates(integer) from public;
revoke all on function public.get_stay_unavailable_dates(integer) from anon;
revoke all on function public.get_stay_unavailable_dates(integer) from authenticated;
grant execute on function public.get_stay_unavailable_dates(integer) to anon, authenticated;
