alter table public.reviews
  add column if not exists is_visible boolean not null default true;

drop policy if exists "Public can read reviews" on public.reviews;
drop policy if exists "Public can read visible reviews" on public.reviews;
create policy "Public can read visible reviews"
  on public.reviews
  for select
  to anon, authenticated
  using (is_visible is true);

create or replace function public.refresh_stay_review_stats(p_stay_id integer)
returns void
language sql
security definer
set search_path = ''
as $function$
  update public.stays s
  set
    rating = coalesce((
      select round(avg(r.rating)::numeric, 2)
      from public.reviews r
      where r.stay_id = p_stay_id and r.is_visible is true
    ), 0),
    reviews_count = (
      select count(*)::integer
      from public.reviews r
      where r.stay_id = p_stay_id and r.is_visible is true
    )
  where s.id = p_stay_id;
$function$;

revoke all on function public.refresh_stay_review_stats(integer) from public, anon, authenticated;

create or replace function public.get_stay_reviews(p_stay_id integer)
returns table (
  id integer, rating integer, comment text,
  created_at timestamp without time zone, user_name text,
  avatar_url text, is_verified boolean, is_own boolean
)
language sql
stable
security definer
set search_path = ''
as $function$
  select
    r.id, r.rating, r.comment, r.created_at,
    coalesce(nullif(btrim(p.full_name), ''), 'کاربر مکانو') as user_name,
    p.avatar_url,
    exists (
      select 1 from public.bookings b
      where b.stay_id = r.stay_id and b.user_id = r.user_id and b.status = 'completed'
    ) as is_verified,
    (auth.uid() is not null and r.user_id = auth.uid()) as is_own
  from public.reviews r
  left join public.profiles p on p.id = r.user_id
  where r.stay_id = p_stay_id and r.is_visible is true
  order by r.created_at desc, r.id desc;
$function$;

create or replace function public.create_stay_review(
  p_stay_id integer, p_rating integer, p_comment text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_comment text := btrim(coalesce(p_comment, ''));
  v_review_id integer;
begin
  if v_user_id is null then raise exception 'برای ثبت نظر ابتدا وارد حساب کاربری شوید.'; end if;
  if p_stay_id is null then raise exception 'اقامتگاه معتبر نیست.'; end if;
  if p_rating is null or p_rating < 1 or p_rating > 5 then raise exception 'امتیاز باید بین ۱ تا ۵ باشد.'; end if;
  if char_length(v_comment) < 5 or char_length(v_comment) > 2000 then raise exception 'متن نظر باید بین ۵ تا ۲۰۰۰ کاراکتر باشد.'; end if;
  if not exists (select 1 from public.stays s where s.id = p_stay_id and s.is_active is true) then
    raise exception 'اقامتگاه موردنظر در دسترس نیست.';
  end if;

  insert into public.reviews (stay_id, user_id, rating, comment)
  values (p_stay_id, v_user_id, p_rating, v_comment)
  returning id into v_review_id;

  perform public.refresh_stay_review_stats(p_stay_id);
  return jsonb_build_object('success', true, 'review_id', v_review_id);
exception
  when unique_violation then raise exception 'شما قبلاً برای این اقامتگاه نظر ثبت کرده‌اید.';
end;
$function$;

create or replace function public.get_admin_stay_reviews()
returns table (
  id integer, stay_id integer, stay_title text, user_id uuid,
  user_name text, avatar_url text, rating integer, comment text,
  created_at timestamp without time zone, is_verified boolean, is_visible boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $function$
begin
  if not public.can_manage_stays() then
    raise exception 'شما دسترسی مدیریت نظرات را ندارید.';
  end if;

  return query
  select
    r.id, r.stay_id, s.title::text, r.user_id,
    coalesce(nullif(btrim(p.full_name), ''), 'کاربر مکانو')::text,
    p.avatar_url, r.rating, r.comment, r.created_at,
    exists (
      select 1 from public.bookings b
      where b.stay_id = r.stay_id and b.user_id = r.user_id and b.status = 'completed'
    ),
    r.is_visible
  from public.reviews r
  join public.stays s on s.id = r.stay_id
  left join public.profiles p on p.id = r.user_id
  order by r.created_at desc, r.id desc;
end;
$function$;

create or replace function public.admin_set_stay_review_visibility(
  p_review_id integer, p_is_visible boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare v_stay_id integer;
begin
  if not public.can_manage_stays() then raise exception 'شما دسترسی مدیریت نظرات را ندارید.'; end if;
  if p_review_id is null or p_is_visible is null then raise exception 'اطلاعات درخواست معتبر نیست.'; end if;

  update public.reviews set is_visible = p_is_visible
  where id = p_review_id returning stay_id into v_stay_id;

  if v_stay_id is null then raise exception 'نظر موردنظر پیدا نشد.'; end if;
  perform public.refresh_stay_review_stats(v_stay_id);
  return jsonb_build_object('success', true);
end;
$function$;

create or replace function public.admin_delete_stay_review(p_review_id integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare v_stay_id integer;
begin
  if not public.can_manage_stays() then raise exception 'شما دسترسی مدیریت نظرات را ندارید.'; end if;
  if p_review_id is null then raise exception 'شناسه نظر معتبر نیست.'; end if;

  select stay_id into v_stay_id from public.reviews where id = p_review_id;
  if v_stay_id is null then raise exception 'نظر موردنظر پیدا نشد.'; end if;

  delete from public.reviews where id = p_review_id;
  perform public.refresh_stay_review_stats(v_stay_id);
  return jsonb_build_object('success', true);
end;
$function$;

revoke all on function public.get_admin_stay_reviews() from public, anon, authenticated;
revoke all on function public.admin_set_stay_review_visibility(integer, boolean) from public, anon, authenticated;
revoke all on function public.admin_delete_stay_review(integer) from public, anon, authenticated;
grant execute on function public.get_admin_stay_reviews() to authenticated;
grant execute on function public.admin_set_stay_review_visibility(integer, boolean) to authenticated;
grant execute on function public.admin_delete_stay_review(integer) to authenticated;
grant execute on function public.get_stay_reviews(integer) to anon, authenticated;
grant execute on function public.create_stay_review(integer, integer, text) to authenticated;
