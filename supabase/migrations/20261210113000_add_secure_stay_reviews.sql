alter table public.reviews
  alter column stay_id set not null,
  alter column user_id set not null;

create unique index if not exists reviews_stay_user_unique
  on public.reviews (stay_id, user_id);

alter table public.stays
  add column if not exists reviews_count integer not null default 0;

update public.stays s
set
  rating = coalesce((
    select round(avg(r.rating)::numeric, 2)
    from public.reviews r
    where r.stay_id = s.id
  ), 0),
  reviews_count = (
    select count(*)::integer
    from public.reviews r
    where r.stay_id = s.id
  );

create or replace function public.get_stay_reviews(p_stay_id integer)
returns table (
  id integer,
  rating integer,
  comment text,
  created_at timestamp without time zone,
  user_name text,
  avatar_url text,
  is_verified boolean,
  is_own boolean
)
language sql
stable
security definer
set search_path = ''
as $function$
  select
    r.id,
    r.rating,
    r.comment,
    r.created_at,
    coalesce(nullif(btrim(p.full_name), ''), 'کاربر مکانو') as user_name,
    p.avatar_url,
    exists (
      select 1
      from public.bookings b
      where b.stay_id = r.stay_id
        and b.user_id = r.user_id
        and b.status = 'completed'
    ) as is_verified,
    (auth.uid() is not null and r.user_id = auth.uid()) as is_own
  from public.reviews r
  left join public.profiles p on p.id = r.user_id
  where r.stay_id = p_stay_id
  order by r.created_at desc, r.id desc;
$function$;

create or replace function public.create_stay_review(
  p_stay_id integer,
  p_rating integer,
  p_comment text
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
  if v_user_id is null then
    raise exception 'برای ثبت نظر ابتدا وارد حساب کاربری شوید.';
  end if;

  if p_stay_id is null then
    raise exception 'اقامتگاه معتبر نیست.';
  end if;

  if p_rating is null or p_rating < 1 or p_rating > 5 then
    raise exception 'امتیاز باید بین ۱ تا ۵ باشد.';
  end if;

  if char_length(v_comment) < 5 or char_length(v_comment) > 2000 then
    raise exception 'متن نظر باید بین ۵ تا ۲۰۰۰ کاراکتر باشد.';
  end if;

  if not exists (
    select 1
    from public.stays s
    where s.id = p_stay_id
      and s.is_active is true
  ) then
    raise exception 'اقامتگاه موردنظر در دسترس نیست.';
  end if;

  insert into public.reviews (stay_id, user_id, rating, comment)
  values (p_stay_id, v_user_id, p_rating, v_comment)
  returning id into v_review_id;

  update public.stays s
  set
    rating = coalesce((
      select round(avg(r.rating)::numeric, 2)
      from public.reviews r
      where r.stay_id = p_stay_id
    ), 0),
    reviews_count = (
      select count(*)::integer
      from public.reviews r
      where r.stay_id = p_stay_id
    )
  where s.id = p_stay_id;

  return jsonb_build_object(
    'success', true,
    'review_id', v_review_id
  );
exception
  when unique_violation then
    raise exception 'شما قبلاً برای این اقامتگاه نظر ثبت کرده‌اید.';
end;
$function$;

revoke all on function public.get_stay_reviews(integer) from public, anon, authenticated;
grant execute on function public.get_stay_reviews(integer) to anon, authenticated;

revoke all on function public.create_stay_review(integer, integer, text) from public, anon, authenticated;
grant execute on function public.create_stay_review(integer, integer, text) to authenticated;

revoke insert, update, delete on public.reviews from anon, authenticated;
