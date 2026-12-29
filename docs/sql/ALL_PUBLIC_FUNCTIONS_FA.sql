-- MAKANO: complete public PostgreSQL function definitions
-- Extracted from live Supabase project xtcwvhvssiltpbwgjjey on 2026-12-29.
-- Includes every public-schema function returned by pg_proc at extraction time,
-- including overloaded signatures. Definitions are reconstructed by pg_get_functiondef().
-- Not included: GRANT/REVOKE, trigger bindings, RLS policies, indexes, extensions,
-- table/type DDL, or migration history. Review dependencies/security before applying.

-- [1/63] add_support_ticket_message(p_ticket_id uuid, p_message text)
-- عنوان فارسی: add support ticket message
-- کاربرد: ثبت پیام جدید در تیکت پشتیبانی؛ مالک تیکت یا کارمند فعال پشتیبانی می‌تواند پیام بفرستد و حساب دمو فقط‌خواندنی است.
CREATE OR REPLACE FUNCTION public.add_support_ticket_message(p_ticket_id uuid, p_message text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_ticket public.support_tickets%rowtype;
  v_message public.support_ticket_messages%rowtype;
  v_is_staff boolean := public.is_active_support_staff();
  v_sender_type text;
BEGIN
  IF public.is_read_only_viewer() THEN
    RAISE EXCEPTION 'حساب دمو فقط اجازه مشاهده دارد و امکان ارسال پاسخ ندارد.'
      USING ERRCODE = '42501';
  END IF;
  IF (SELECT auth.uid()) IS NULL THEN
    RAISE EXCEPTION 'برای پاسخ‌دادن باید وارد حساب کاربری شوید.';
  END IF;
  IF char_length(btrim(coalesce(p_message,''))) NOT BETWEEN 1 AND 5000 THEN
    RAISE EXCEPTION 'متن پاسخ باید بین ۱ تا ۵۰۰۰ کاراکتر باشد.';
  END IF;

  SELECT * INTO v_ticket
  FROM public.support_tickets
  WHERE id = p_ticket_id
  FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'درخواست پشتیبانی پیدا نشد.'; END IF;
  IF NOT v_is_staff AND v_ticket.user_id IS DISTINCT FROM (SELECT auth.uid()) THEN
    RAISE EXCEPTION 'شما اجازه پاسخ‌دادن به این درخواست را ندارید.';
  END IF;
  IF NOT v_is_staff AND v_ticket.status IN ('resolved','closed') THEN
    RAISE EXCEPTION 'این درخواست بسته شده است. برای ادامه گفتگو با پشتیبانی تماس بگیرید.';
  END IF;

  v_sender_type := CASE WHEN v_is_staff THEN 'staff' ELSE 'customer' END;
  INSERT INTO public.support_ticket_messages(ticket_id,sender_id,sender_type,message)
  VALUES(p_ticket_id,(SELECT auth.uid()),v_sender_type,btrim(p_message))
  RETURNING * INTO v_message;

  UPDATE public.support_tickets
  SET status=CASE WHEN v_is_staff THEN 'waiting_for_customer' ELSE 'waiting_for_support' END,
      resolved_at=NULL, closed_at=NULL, updated_at=now()
  WHERE id=p_ticket_id;

  RETURN jsonb_build_object('success',true,'message_id',v_message.id);
END;
$function$

-- [2/63] admin_create_stay(p_stay jsonb, p_amenity_ids integer[], p_rule_ids integer[])
-- عنوان فارسی: admin create stay
-- کاربرد: ایجاد اقامتگاه از اطلاعات ورودی، همراه با ثبت امکانات و قوانین انتخاب‌شده و اعتبارسنجی داده‌ها.
CREATE OR REPLACE FUNCTION public.admin_create_stay(p_stay jsonb, p_amenity_ids integer[] DEFAULT ARRAY[]::integer[], p_rule_ids integer[] DEFAULT ARRAY[]::integer[])
 RETURNS integer
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
DECLARE
  v_stay_id integer;
BEGIN
  IF NOT public.can_manage_stays() THEN
    RAISE EXCEPTION 'اجازه ایجاد اقامتگاه را ندارید.';
  END IF;

  IF NULLIF(p_stay->>'title', '') IS NULL THEN
    RAISE EXCEPTION 'عنوان اقامتگاه الزامی است.';
  END IF;
  IF NULLIF(p_stay->>'property_type_id', '') IS NULL
     OR NULLIF(p_stay->>'region_type_id', '') IS NULL THEN
    RAISE EXCEPTION 'نوع ملک و موقعیت جغرافیایی الزامی هستند.';
  END IF;
  IF COALESCE(NULLIF(p_stay->>'price_per_night', '')::numeric, 0) <= 0 THEN
    RAISE EXCEPTION 'قیمت پایه باید بیشتر از صفر باشد.';
  END IF;
  IF COALESCE(NULLIF(p_stay->>'capacity', '')::integer, 0) < 1 THEN
    RAISE EXCEPTION 'ظرفیت پایه باید حداقل یک نفر باشد.';
  END IF;
  IF COALESCE(NULLIF(p_stay->>'discount', '')::integer, 0) NOT BETWEEN 0 AND 100 THEN
    RAISE EXCEPTION 'درصد تخفیف باید بین صفر تا صد باشد.';
  END IF;
  IF COALESCE(NULLIF(p_stay->>'extra_capacity', '')::integer, 0) < 0
     OR COALESCE(NULLIF(p_stay->>'rooms_count', '')::integer, 0) < 0 THEN
    RAISE EXCEPTION 'ظرفیت اضافه و تعداد اتاق نمی‌توانند منفی باشند.';
  END IF;

  INSERT INTO public.stays (
    title,
    description,
    property_type_id,
    region_type_id,
    city_id,
    neighborhood,
    price_per_night,
    discount,
    capacity,
    extra_capacity,
    rooms_count,
    is_active,
    latitude,
    longitude
  )
  VALUES (
    NULLIF(p_stay->>'title', ''),
    NULLIF(p_stay->>'description', ''),
    NULLIF(p_stay->>'property_type_id', '')::integer,
    NULLIF(p_stay->>'region_type_id', '')::integer,
    NULLIF(p_stay->>'city_id', '')::integer,
    NULLIF(p_stay->>'neighborhood', ''),
    (p_stay->>'price_per_night')::numeric,
    COALESCE(NULLIF(p_stay->>'discount', '')::integer, 0),
    (p_stay->>'capacity')::integer,
    COALESCE(NULLIF(p_stay->>'extra_capacity', '')::integer, 0),
    COALESCE(NULLIF(p_stay->>'rooms_count', '')::integer, 0),
    COALESCE(NULLIF(p_stay->>'is_active', '')::boolean, TRUE),
    NULLIF(p_stay->>'latitude', '')::numeric,
    NULLIF(p_stay->>'longitude', '')::numeric
  )
  RETURNING id INTO v_stay_id;

  INSERT INTO public.property_amenity (property_id, amenity_id)
  SELECT v_stay_id, ids.amenity_id
  FROM unnest(COALESCE(p_amenity_ids, ARRAY[]::integer[])) AS ids(amenity_id)
  ON CONFLICT DO NOTHING;

  INSERT INTO public.property_rule (property_id, rule_id)
  SELECT v_stay_id, ids.rule_id
  FROM unnest(COALESCE(p_rule_ids, ARRAY[]::integer[])) AS ids(rule_id)
  ON CONFLICT DO NOTHING;

  RETURN v_stay_id;
END;
$function$

-- [3/63] admin_delete_stay_review(p_review_id integer)
-- عنوان فارسی: admin delete stay review
-- کاربرد: حذف نظر مربوط به اقامتگاه با بررسی مجوز مدیریتی و شناسه نظر.
CREATE OR REPLACE FUNCTION public.admin_delete_stay_review(p_review_id integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_stay_id integer;
begin
  if not public.can_manage_stays() then
    raise exception 'شما دسترسی مدیریت نظرات را ندارید.';
  end if;

  if p_review_id is null then
    raise exception 'شناسه نظر معتبر نیست.';
  end if;

  select stay_id into v_stay_id
  from public.reviews
  where id = p_review_id;

  if v_stay_id is null then
    raise exception 'نظر موردنظر پیدا نشد.';
  end if;

  delete from public.reviews where id = p_review_id;
  perform public.refresh_stay_review_stats(v_stay_id);

  return jsonb_build_object('success', true);
end;
$function$

-- [4/63] admin_manage_booking(p_booking_id bigint, p_action text, p_reason text)
-- عنوان فارسی: admin manage booking
-- کاربرد: مدیریت وضعیت رزرو توسط مدیر مجاز؛ شامل لغو، ثبت ورود مهمان و تکمیل رزرو با کنترل وضعیت و دلیل لازم.
CREATE OR REPLACE FUNCTION public.admin_manage_booking(p_booking_id bigint, p_action text, p_reason text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_stay_id integer;
  v_booking public.bookings%ROWTYPE;
  v_now timestamptz := now();
  v_new_status text;
  v_reason text;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = v_user_id
    AND p.role IN ('admin', 'owner') AND p.is_active IS TRUE) THEN
    RAISE EXCEPTION 'Access denied';
  END IF;
  IF p_action IS NULL OR p_action NOT IN ('cancel', 'check_in', 'complete') THEN
    RAISE EXCEPTION 'عملیات نامعتبر است.';
  END IF;

  SELECT b.stay_id INTO v_stay_id FROM public.bookings b WHERE b.id = p_booking_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'رزرو پیدا نشد.'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('approve_booking:' || v_stay_id::text, 0));

  SELECT * INTO v_booking FROM public.bookings b WHERE b.id = p_booking_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'رزرو پیدا نشد.'; END IF;

  IF p_action = 'cancel' THEN
    IF v_booking.status NOT IN ('pending_approval', 'pending_payment', 'paid') THEN
      RAISE EXCEPTION 'این رزرو در وضعیت قابل لغو توسط مدیر نیست.';
    END IF;
    v_reason := NULLIF(trim(coalesce(p_reason, '')), '');
    IF v_reason IS NULL THEN RAISE EXCEPTION 'برای لغو رزرو، ثبت دلیل الزامی است.'; END IF;
    v_new_status := 'cancelled_by_host';
    UPDATE public.bookings SET status = v_new_status, cancelled_at = v_now,
      cancellation_reason = v_reason, updated_at = v_now WHERE id = p_booking_id;
    UPDATE public.payment_attempts SET status = 'cancelled', completed_at = v_now
      WHERE booking_id = p_booking_id AND status = 'pending';

    IF EXISTS (SELECT 1 FROM public.settings s WHERE s.id = 1 AND s.auto_booking_enabled IS TRUE)
       AND EXISTS (SELECT 1 FROM public.bookings b WHERE b.stay_id = v_stay_id AND b.status = 'pending_approval') THEN
      INSERT INTO public.auto_booking_batches (stay_id, started_at, process_at)
      VALUES (v_stay_id, v_now, v_now)
      ON CONFLICT (stay_id) DO UPDATE SET process_at = LEAST(public.auto_booking_batches.process_at, EXCLUDED.process_at);
    END IF;
  ELSIF p_action = 'check_in' THEN
    IF v_booking.status <> 'paid' THEN RAISE EXCEPTION 'فقط رزرو پرداخت‌شده قابل ثبت ورود است.'; END IF;
    v_new_status := 'checked_in';
    UPDATE public.bookings SET status = v_new_status, updated_at = v_now WHERE id = p_booking_id;
  ELSE
    IF v_booking.status <> 'checked_in' THEN RAISE EXCEPTION 'فقط رزرو در حال اقامت قابل ثبت به‌عنوان تمام‌شده است.'; END IF;
    v_new_status := 'completed';
    UPDATE public.bookings SET status = v_new_status, updated_at = v_now WHERE id = p_booking_id;
  END IF;

  RETURN jsonb_build_object('success', true, 'booking_id', p_booking_id, 'status', v_new_status);
END;
$function$

-- [5/63] admin_set_stay_review_visibility(p_review_id integer, p_is_visible boolean)
-- عنوان فارسی: admin set stay review visibility
-- کاربرد: نمایش یا مخفی‌کردن نظر اقامتگاه بدون حذف آن، با کنترل دسترسی مدیر.
CREATE OR REPLACE FUNCTION public.admin_set_stay_review_visibility(p_review_id integer, p_is_visible boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_stay_id integer;
begin
  if not public.can_manage_stays() then
    raise exception 'شما دسترسی مدیریت نظرات را ندارید.';
  end if;

  if p_review_id is null or p_is_visible is null then
    raise exception 'اطلاعات درخواست معتبر نیست.';
  end if;

  update public.reviews
  set is_visible = p_is_visible
  where id = p_review_id
  returning stay_id into v_stay_id;

  if v_stay_id is null then
    raise exception 'نظر موردنظر پیدا نشد.';
  end if;

  perform public.refresh_stay_review_stats(v_stay_id);

  return jsonb_build_object('success', true);
end;
$function$

-- [6/63] admin_set_user_active(p_user_id uuid, p_is_active boolean)
-- عنوان فارسی: admin set user active
-- کاربرد: فعال یا غیرفعال‌کردن حساب کاربر با کنترل نقش مدیر و محافظت از مالک‌های فعال.
CREATE OR REPLACE FUNCTION public.admin_set_user_active(p_user_id uuid, p_is_active boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_actor public.profiles%rowtype;
  v_target public.profiles%rowtype;
  v_active_owners bigint;
begin
  select * into v_actor from public.profiles
  where id = (select auth.uid()) and is_active is true;
  if not found then raise exception 'دسترسی غیرمجاز.'; end if;

  if p_user_id = v_actor.id then raise exception 'امکان غیرفعال‌سازی حساب خودتان وجود ندارد.'; end if;
  if p_is_active is null then raise exception 'وضعیت انتخاب‌شده معتبر نیست.'; end if;

  select * into v_target from public.profiles where id = p_user_id for update;
  if not found then raise exception 'کاربر پیدا نشد.'; end if;

  if v_actor.role = 'owner' then
    null;
  elsif v_actor.role = 'admin' and v_actor.can_manage_users then
    if v_target.role <> 'customer' then
      raise exception 'مدیر فقط می‌تواند حساب مشتریان را فعال یا غیرفعال کند.';
    end if;
  else
    raise exception 'شما اجازه مدیریت وضعیت کاربران را ندارید.';
  end if;

  if v_target.role = 'owner' and p_is_active is false then
    select count(*) into v_active_owners
    from public.profiles where role = 'owner' and is_active is true;
    if v_active_owners <= 1 then raise exception 'حداقل یک مالک فعال باید در سیستم باقی بماند.'; end if;
  end if;

  update public.profiles
  set is_active = p_is_active, updated_at = now()
  where id = p_user_id;

  return jsonb_build_object('success', true, 'user_id', p_user_id, 'is_active', p_is_active);
end;
$function$

-- [7/63] admin_update_stay(p_stay_id integer, p_stay jsonb, p_amenity_ids integer[], p_rule_ids integer[])
-- عنوان فارسی: admin update stay
-- کاربرد: ویرایش اطلاعات اقامتگاه و جایگزینی ارتباط‌های امکانات و قوانین آن پس از اعتبارسنجی.
CREATE OR REPLACE FUNCTION public.admin_update_stay(p_stay_id integer, p_stay jsonb, p_amenity_ids integer[] DEFAULT ARRAY[]::integer[], p_rule_ids integer[] DEFAULT ARRAY[]::integer[])
 RETURNS integer
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN
  IF NOT public.can_manage_stays() THEN
    RAISE EXCEPTION 'اجازه ویرایش اقامتگاه را ندارید.';
  END IF;

  IF NULLIF(p_stay->>'title', '') IS NULL THEN
    RAISE EXCEPTION 'عنوان اقامتگاه الزامی است.';
  END IF;
  IF NULLIF(p_stay->>'property_type_id', '') IS NULL
     OR NULLIF(p_stay->>'region_type_id', '') IS NULL THEN
    RAISE EXCEPTION 'نوع ملک و موقعیت جغرافیایی الزامی هستند.';
  END IF;
  IF COALESCE(NULLIF(p_stay->>'price_per_night', '')::numeric, 0) <= 0 THEN
    RAISE EXCEPTION 'قیمت پایه باید بیشتر از صفر باشد.';
  END IF;
  IF COALESCE(NULLIF(p_stay->>'capacity', '')::integer, 0) < 1 THEN
    RAISE EXCEPTION 'ظرفیت پایه باید حداقل یک نفر باشد.';
  END IF;
  IF COALESCE(NULLIF(p_stay->>'discount', '')::integer, 0) NOT BETWEEN 0 AND 100 THEN
    RAISE EXCEPTION 'درصد تخفیف باید بین صفر تا صد باشد.';
  END IF;
  IF COALESCE(NULLIF(p_stay->>'extra_capacity', '')::integer, 0) < 0
     OR COALESCE(NULLIF(p_stay->>'rooms_count', '')::integer, 0) < 0 THEN
    RAISE EXCEPTION 'ظرفیت اضافه و تعداد اتاق نمی‌توانند منفی باشند.';
  END IF;

  UPDATE public.stays
  SET
    title = NULLIF(p_stay->>'title', ''),
    description = NULLIF(p_stay->>'description', ''),
    property_type_id = NULLIF(p_stay->>'property_type_id', '')::integer,
    region_type_id = NULLIF(p_stay->>'region_type_id', '')::integer,
    city_id = NULLIF(p_stay->>'city_id', '')::integer,
    neighborhood = NULLIF(p_stay->>'neighborhood', ''),
    price_per_night = (p_stay->>'price_per_night')::numeric,
    discount = COALESCE(NULLIF(p_stay->>'discount', '')::integer, 0),
    capacity = (p_stay->>'capacity')::integer,
    extra_capacity = COALESCE(NULLIF(p_stay->>'extra_capacity', '')::integer, 0),
    rooms_count = COALESCE(NULLIF(p_stay->>'rooms_count', '')::integer, 0),
    is_active = COALESCE(NULLIF(p_stay->>'is_active', '')::boolean, TRUE),
    latitude = NULLIF(p_stay->>'latitude', '')::numeric,
    longitude = NULLIF(p_stay->>'longitude', '')::numeric
  WHERE id = p_stay_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'اقامتگاه موردنظر پیدا نشد.';
  END IF;

  DELETE FROM public.property_amenity WHERE property_id = p_stay_id;
  DELETE FROM public.property_rule WHERE property_id = p_stay_id;

  INSERT INTO public.property_amenity (property_id, amenity_id)
  SELECT p_stay_id, ids.amenity_id
  FROM unnest(COALESCE(p_amenity_ids, ARRAY[]::integer[])) AS ids(amenity_id)
  ON CONFLICT DO NOTHING;

  INSERT INTO public.property_rule (property_id, rule_id)
  SELECT p_stay_id, ids.rule_id
  FROM unnest(COALESCE(p_rule_ids, ARRAY[]::integer[])) AS ids(rule_id)
  ON CONFLICT DO NOTHING;

  RETURN p_stay_id;
END;
$function$

-- [8/63] admin_update_support_ticket(p_ticket_id uuid, p_status text, p_priority text)
-- عنوان فارسی: admin update support ticket
-- کاربرد: تغییر وضعیت و اولویت تیکت پشتیبانی توسط نیروی فعال پشتیبانی؛ حساب دمو اجازه تغییر ندارد.
CREATE OR REPLACE FUNCTION public.admin_update_support_ticket(p_ticket_id uuid, p_status text, p_priority text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
  IF public.is_read_only_viewer() THEN
    RAISE EXCEPTION 'حساب دمو فقط اجازه مشاهده دارد و امکان تغییر اطلاعات ندارد.'
      USING ERRCODE = '42501';
  END IF;

  IF NOT public.is_active_support_staff() THEN
    RAISE EXCEPTION 'شما اجازه مدیریت درخواست‌های پشتیبانی را ندارید.';
  END IF;

  IF p_status NOT IN ('new','in_progress','waiting_for_customer','waiting_for_support','resolved','closed') THEN
    RAISE EXCEPTION 'وضعیت انتخاب‌شده معتبر نیست.';
  END IF;
  IF p_priority NOT IN ('low','normal','high','urgent') THEN
    RAISE EXCEPTION 'اولویت انتخاب‌شده معتبر نیست.';
  END IF;

  UPDATE public.support_tickets
  SET status=p_status,
      priority=p_priority,
      resolved_at=CASE WHEN p_status='resolved' THEN COALESCE(resolved_at,now()) ELSE NULL END,
      closed_at=CASE WHEN p_status='closed' THEN COALESCE(closed_at,now()) ELSE NULL END,
      updated_at=now()
  WHERE id=p_ticket_id;

  IF NOT FOUND THEN RAISE EXCEPTION 'درخواست پشتیبانی پیدا نشد.'; END IF;
  RETURN jsonb_build_object('success',true);
END;
$function$

-- [9/63] admin_update_user_permissions(p_user_id uuid, p_can_manage_users boolean, p_can_manage_roles boolean)
-- عنوان فارسی: admin update user permissions
-- کاربرد: تنظیم مجوزهای مدیریتی کاربر؛ این عملیات فقط در اختیار مالک فعال است.
CREATE OR REPLACE FUNCTION public.admin_update_user_permissions(p_user_id uuid, p_can_manage_users boolean, p_can_manage_roles boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_actor public.profiles%rowtype;
  v_target public.profiles%rowtype;
begin
  select * into v_actor from public.profiles
  where id = (select auth.uid()) and role = 'owner' and is_active is true;
  if not found then raise exception 'تنها مالک فعال می‌تواند سطح دسترسی مدیران را تنظیم کند.'; end if;

  if p_user_id = v_actor.id then raise exception 'سطح دسترسی مالک قابل تغییر نیست.'; end if;

  select * into v_target from public.profiles where id = p_user_id for update;
  if not found or v_target.role <> 'admin' then
    raise exception 'سطح دسترسی فقط برای حساب‌های دارای نقش مدیر قابل تنظیم است.';
  end if;

  update public.profiles
  set can_manage_users = coalesce(p_can_manage_users, false),
      can_manage_roles = coalesce(p_can_manage_roles, false),
      updated_at = now()
  where id = p_user_id;

  return jsonb_build_object(
    'success', true,
    'user_id', p_user_id,
    'can_manage_users', coalesce(p_can_manage_users, false),
    'can_manage_roles', coalesce(p_can_manage_roles, false)
  );
end;
$function$

-- [10/63] admin_update_user_role(p_user_id uuid, p_role text)
-- عنوان فارسی: admin update user role
-- کاربرد: تغییر نقش کاربر با کنترل نقش‌های مجاز و جلوگیری از تغییرات ناامن در مالک‌های فعال.
CREATE OR REPLACE FUNCTION public.admin_update_user_role(p_user_id uuid, p_role text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
  else
    raise exception 'شما اجازه تغییر نقش کاربران را ندارید.';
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
$function$

-- [11/63] approve_booking(p_booking_id bigint)
-- عنوان فارسی: approve booking
-- کاربرد: تأیید درخواست رزرو و انتقال آن به مرحله انتظار پرداخت؛ هم‌زمانی رزرو و مهلت پرداخت بررسی/تنظیم می‌شود.
CREATE OR REPLACE FUNCTION public.approve_booking(p_booking_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_booking public.bookings%ROWTYPE;
  v_stay_id integer;
  v_now timestamptz := now();
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('admin', 'owner')
      AND is_active IS TRUE
  ) THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  SELECT stay_id INTO v_stay_id
  FROM public.bookings
  WHERE id = p_booking_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Booking not found';
  END IF;

  PERFORM pg_advisory_xact_lock(
    hashtextextended('approve_booking:' || v_stay_id::text, 0)
  );

  SELECT * INTO v_booking
  FROM public.bookings
  WHERE id = p_booking_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Booking not found';
  END IF;

  IF v_booking.status <> 'pending_approval' THEN
    RAISE EXCEPTION 'Only pending approval bookings can be approved';
  END IF;

  -- Only paid or checked-in reservations lock dates.
  IF EXISTS (
    SELECT 1
    FROM public.bookings b
    WHERE b.stay_id = v_booking.stay_id
      AND b.id <> v_booking.id
      AND b.check_in < v_booking.check_out
      AND b.check_out > v_booking.check_in
      AND b.status IN ('paid', 'checked_in')
  ) THEN
    RAISE EXCEPTION 'Overlapping confirmed booking already exists';
  END IF;

  UPDATE public.bookings
  SET status = 'pending_payment',
      approved_at = v_now,
      expires_at = v_now + interval '30 minutes',
      updated_at = v_now
  WHERE id = p_booking_id;

  RETURN jsonb_build_object(
    'success', true,
    'booking_id', p_booking_id,
    'status', 'pending_payment',
    'expires_at', v_now + interval '30 minutes'
  );
END;
$function$

-- [12/63] calculate_stay_price(p_stay_id integer, p_check_in date, p_check_out date, p_guest_count integer)
-- عنوان فارسی: calculate stay price
-- کاربرد: محاسبه قیمت رزرو بر اساس شب‌ها، تخفیف، تعطیلات، آخر هفته و مهمان اضافه؛ خروجی شامل جزئیات مبلغ است.
CREATE OR REPLACE FUNCTION public.calculate_stay_price(p_stay_id integer, p_check_in date, p_check_out date, p_guest_count integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
DECLARE
    v_stay RECORD;
    v_settings RECORD;

    v_nights INTEGER;
    v_base_price NUMERIC;
    v_discount_percent NUMERIC;
    v_discount_amount NUMERIC;
    v_discounted_base NUMERIC;

    v_weekend_percent NUMERIC;
    v_holiday_percent NUMERIC;
    v_extra_guest_price NUMERIC;

    v_weekend_nights INTEGER := 0;
    v_holiday_nights INTEGER := 0;

    v_weekend_amount NUMERIC := 0;
    v_holiday_amount NUMERIC := 0;
    v_extra_guest_amount NUMERIC := 0;

    v_base_amount NUMERIC := 0;
    v_total_amount NUMERIC := 0;

    v_extra_guests INTEGER := 0;
    v_night_date DATE;
    v_min_nights INTEGER;
BEGIN
    IF p_stay_id IS NULL THEN
        RAISE EXCEPTION 'شناسه اقامتگاه الزامی است.';
    END IF;

    IF p_check_in IS NULL OR p_check_out IS NULL THEN
        RAISE EXCEPTION 'تاریخ ورود و خروج الزامی است.';
    END IF;

    IF p_check_out <= p_check_in THEN
        RAISE EXCEPTION 'تاریخ خروج باید بعد از تاریخ ورود باشد.';
    END IF;

    IF p_guest_count IS NULL OR p_guest_count < 1 THEN
        RAISE EXCEPTION 'تعداد مهمان باید حداقل یک نفر باشد.';
    END IF;

    SELECT
        s.id,
        s.title,
        s.price_per_night,
        s.discount,
        s.capacity,
        COALESCE(s.extra_capacity, 0) AS extra_capacity,
        s.is_active
    INTO v_stay
    FROM public.stays AS s
    WHERE s.id = p_stay_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'اقامتگاه موردنظر پیدا نشد.';
    END IF;

    IF COALESCE(v_stay.is_active, FALSE) = FALSE THEN
        RAISE EXCEPTION 'این اقامتگاه در حال حاضر فعال نیست.';
    END IF;

    IF v_stay.price_per_night IS NULL
       OR v_stay.price_per_night < 0 THEN
        RAISE EXCEPTION 'قیمت پایه اقامتگاه معتبر نیست.';
    END IF;

    IF v_stay.capacity IS NULL OR v_stay.capacity < 1 THEN
        RAISE EXCEPTION 'ظرفیت اقامتگاه معتبر نیست.';
    END IF;

    IF p_guest_count > v_stay.capacity + v_stay.extra_capacity THEN
        RAISE EXCEPTION
            'ظرفیت اقامتگاه حداکثر % نفر است.',
            v_stay.capacity + v_stay.extra_capacity;
    END IF;

    SELECT
        COALESCE(s.weekend_markup_percent, 30) AS weekend_percent,
        COALESCE(s.holiday_markup_percent, 35) AS holiday_percent,
        COALESCE(s."extraGuest_markup_percent", 150000) AS extra_guest_price,
        COALESCE(s.min_nights_limit, 1) AS min_nights
    INTO v_settings
    FROM public.settings AS s
    WHERE s.id = 1;

    IF NOT FOUND THEN
        v_settings.weekend_percent := 30;
        v_settings.holiday_percent := 35;
        v_settings.extra_guest_price := 150000;
        v_settings.min_nights := 1;
    END IF;

    IF v_settings.weekend_percent < 0
       OR v_settings.holiday_percent < 0
       OR v_settings.extra_guest_price < 0
       OR v_settings.min_nights < 1 THEN
        RAISE EXCEPTION 'تنظیمات قیمت‌گذاری معتبر نیست.';
    END IF;

    v_nights := p_check_out - p_check_in;

    IF v_nights < v_settings.min_nights THEN
        RAISE EXCEPTION
            'حداقل مدت اقامت % شب است.',
            v_settings.min_nights;
    END IF;

    v_base_price := v_stay.price_per_night;

    -- نبود تخفیف یا NULL بودن آن باعث خطا نمی‌شود.
    v_discount_percent := LEAST(
        100,
        GREATEST(0, COALESCE(v_stay.discount, 0))
    );

    v_base_amount := v_base_price * v_nights;

    v_discount_amount := ROUND(
        v_base_amount * v_discount_percent / 100
    );

    v_discounted_base := v_base_amount - v_discount_amount;

    -- تاریخ ورود حساب می‌شود؛ تاریخ خروج حساب نمی‌شود.
    FOR v_night_date IN
        SELECT generate_series(
            p_check_in,
            p_check_out - 1,
            INTERVAL '1 day'
        )::DATE
    LOOP
        IF EXISTS (
            SELECT 1
            FROM public.holidays AS h
            WHERE h.holiday_date = v_night_date
        ) THEN
            v_holiday_nights := v_holiday_nights + 1;ELSIF EXTRACT(DOW FROM v_night_date) IN (4, 5) THEN
            v_weekend_nights := v_weekend_nights + 1;
        END IF;
    END LOOP;

    v_weekend_amount := ROUND(
        (v_discounted_base / v_nights)
        * v_weekend_nights
        * v_settings.weekend_percent / 100
    );

    v_holiday_amount := ROUND(
        (v_discounted_base / v_nights)
        * v_holiday_nights
        * v_settings.holiday_percent / 100
    );

    v_extra_guests := GREATEST(
        0,
        p_guest_count - v_stay.capacity
    );

    v_extra_guest_amount :=
        v_extra_guests
        * v_settings.extra_guest_price
        * v_nights;

    v_total_amount :=
        v_discounted_base
        + v_weekend_amount
        + v_holiday_amount
        + v_extra_guest_amount;

    RETURN jsonb_build_object(
        'stay_id', v_stay.id,
        'stay_title', v_stay.title,
        'check_in', p_check_in,
        'check_out', p_check_out,
        'nights', v_nights,
        'guest_count', p_guest_count,
        'base_price_per_night', v_base_price,
        'base_amount', v_base_amount,
        'discount_percent', v_discount_percent,
        'discount_amount', v_discount_amount,
        'discounted_base_amount', v_discounted_base,
        'weekend_nights', v_weekend_nights,
        'weekend_markup_percent', v_settings.weekend_percent,
        'weekend_markup_amount', v_weekend_amount,
        'holiday_nights', v_holiday_nights,
        'holiday_markup_percent', v_settings.holiday_percent,
        'holiday_markup_amount', v_holiday_amount,
        'extra_guests', v_extra_guests,
        'extra_guest_price_per_night', v_settings.extra_guest_price,
        'extra_guest_amount', v_extra_guest_amount,
        'total_amount', v_total_amount
    );
END;
$function$

-- [13/63] can_manage_stays()
-- عنوان فارسی: can manage stays
-- کاربرد: بررسی می‌کند کاربر واردشده و فعال، مجوز مدیریتی اقامتگاه‌ها را دارد یا نه.
CREATE OR REPLACE FUNCTION public.can_manage_stays()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.is_active IS TRUE
      AND p.role IN ('admin', 'owner', 'demo')
  );
$function$

-- [14/63] cancel_booking_by_guest(p_booking_id bigint)
-- عنوان فارسی: cancel booking by guest
-- کاربرد: لغو رزرو توسط صاحب رزرو، با بررسی مالکیت رزرو و وضعیت فعلی آن.
CREATE OR REPLACE FUNCTION public.cancel_booking_by_guest(p_booking_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_stay_id integer;
  v_booking public.bookings%ROWTYPE;
  v_now timestamptz := now();
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'ابتدا وارد حساب کاربری شوید.'; END IF;
  SELECT b.stay_id INTO v_stay_id FROM public.bookings b
  WHERE b.id = p_booking_id AND b.user_id = v_user_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'رزرو پیدا نشد یا متعلق به شما نیست.'; END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended('approve_booking:' || v_stay_id::text, 0));

  SELECT * INTO v_booking FROM public.bookings b
  WHERE b.id = p_booking_id AND b.user_id = v_user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'رزرو پیدا نشد.'; END IF;
  IF v_booking.status NOT IN ('pending_approval', 'pending_payment') THEN
    RAISE EXCEPTION 'این رزرو در وضعیت قابل لغو توسط مسافر نیست.';
  END IF;

  UPDATE public.bookings SET status = 'cancelled_by_guest',
    cancelled_at = v_now, cancellation_reason = 'درخواست توسط مسافر لغو شد.', updated_at = v_now
  WHERE id = p_booking_id;

  UPDATE public.payment_attempts SET status = 'cancelled', completed_at = v_now
  WHERE booking_id = p_booking_id AND user_id = v_user_id AND status = 'pending';

  IF EXISTS (SELECT 1 FROM public.settings s WHERE s.id = 1 AND s.auto_booking_enabled IS TRUE)
     AND EXISTS (SELECT 1 FROM public.bookings b WHERE b.stay_id = v_stay_id AND b.status = 'pending_approval') THEN
    INSERT INTO public.auto_booking_batches (stay_id, started_at, process_at)
    VALUES (v_stay_id, v_now, v_now)
    ON CONFLICT (stay_id) DO UPDATE SET process_at = LEAST(public.auto_booking_batches.process_at, EXCLUDED.process_at);
  END IF;

  RETURN jsonb_build_object('success', true, 'booking_id', p_booking_id, 'status', 'cancelled_by_guest');
END;
$function$

-- [15/63] cancel_payment_attempt(p_attempt_id uuid)
-- عنوان فارسی: cancel payment attempt
-- کاربرد: لغو تلاش پرداخت متعلق به کاربر و به‌روزرسانی وضعیت آن طبق چرخه پرداخت.
CREATE OR REPLACE FUNCTION public.cancel_payment_attempt(p_attempt_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
v_user_id UUID;
v_booking_id BIGINT;
v_booking_status TEXT;
v_attempt_status TEXT;
BEGIN
-- احراز هویت
v_user_id := auth.uid();

IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'ابتدا وارد حساب کاربری شوید.';
END IF;

-- پیدا کردن رزرو متعلق به کاربر
SELECT pa.booking_id
INTO v_booking_id
FROM public.payment_attempts pa
WHERE pa.id = p_attempt_id
  AND pa.user_id = v_user_id;

IF NOT FOUND THEN
    RAISE EXCEPTION 'تلاش پرداخت پیدا نشد یا متعلق به شما نیست.';
END IF;

-- قفل رزرو
SELECT b.status
INTO v_booking_status
FROM public.bookings b
WHERE b.id = v_booking_id
  AND b.user_id = v_user_id
FOR UPDATE;

IF NOT FOUND THEN
    RAISE EXCEPTION 'رزرو معتبر نیست.';
END IF;

IF v_booking_status <> 'pending_payment' THEN
    RAISE EXCEPTION 'این رزرو دیگر در وضعیت قابل پرداخت نیست.';
END IF;

-- قفل تلاش پرداخت
SELECT pa.status
INTO v_attempt_status
FROM public.payment_attempts pa
WHERE pa.id = p_attempt_id
  AND pa.booking_id = v_booking_id
  AND pa.user_id = v_user_id
FOR UPDATE;

IF NOT FOUND THEN
    RAISE EXCEPTION 'تلاش پرداخت پیدا نشد.';
END IF;

IF v_attempt_status <> 'pending' THEN
    RAISE EXCEPTION 'این تلاش پرداخت قبلاً تعیین تکلیف شده است.';
END IF;

-- لغو تلاش پرداخت
UPDATE public.payment_attempts
SET
    status = 'cancelled',
    completed_at = NOW()
WHERE id = p_attempt_id;

RETURN JSONB_BUILD_OBJECT(
    'success', TRUE,
    'attempt_id', p_attempt_id,
    'booking_id', v_booking_id,
    'attempt_status', 'cancelled',
    'booking_status', v_booking_status
);
END;
$function$

-- [16/63] capture_admin_activity()
-- عنوان فارسی: capture admin activity
-- کاربرد: ثبت خودکار رویداد فعالیت مدیر و جزئیات تغییرات رکورد برای گزارش فعالیت‌ها.
CREATE OR REPLACE FUNCTION public.capture_admin_activity()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public'
AS $function$
declare
  v_actor_id uuid := auth.uid();
  v_actor_name text;
  v_actor_role text;
  v_old jsonb := '{}'::jsonb;
  v_new jsonb := '{}'::jsonb;
  v_old_safe jsonb := '{}'::jsonb;
  v_new_safe jsonb := '{}'::jsonb;
  v_action text;
  v_entity_id text;
  v_changed_fields text[] := '{}'::text[];
  v_summary text;
begin
  if v_actor_id is null then
    if tg_op = 'DELETE' then return old; else return new; end if;
  end if;
  select p.full_name, p.role into v_actor_name, v_actor_role
  from public.profiles p
  where p.id = v_actor_id and p.is_active is true
    and p.role in ('owner', 'admin', 'developer');
  if v_actor_role is null then
    if tg_op = 'DELETE' then return old; else return new; end if;
  end if;
  if tg_op in ('UPDATE', 'DELETE') then v_old := to_jsonb(old); end if;
  if tg_op in ('INSERT', 'UPDATE') then v_new := to_jsonb(new); end if;
  v_old_safe := v_old - array[
    'phone','national_code','iban','email','reply_token','payment_reference',
    'password','message','content','description','cancellation_reason',
    'failure_reason','inbound_email_id','avatar_url','cover_image','image_url',
    'latitude','longitude'
  ]::text[];
  v_new_safe := v_new - array[
    'phone','national_code','iban','email','reply_token','payment_reference',
    'password','message','content','description','cancellation_reason',
    'failure_reason','inbound_email_id','avatar_url','cover_image','image_url',
    'latitude','longitude'
  ]::text[];
  select coalesce(array_agg(k order by k), '{}'::text[])
  into v_changed_fields
  from jsonb_object_keys(v_old_safe || v_new_safe) as keys(k)
  where (v_old_safe -> k) is distinct from (v_new_safe -> k);
  v_action := case tg_op when 'INSERT' then 'create' when 'DELETE' then 'delete' else 'update' end;
  if tg_op = 'UPDATE' and tg_table_name = 'profiles'
     and (v_old_safe -> 'role') is distinct from (v_new_safe -> 'role') then
    v_action := 'role_change';
  elsif tg_op = 'UPDATE' and tg_table_name = 'articles'
     and (v_old_safe -> 'status') is distinct from (v_new_safe -> 'status') then
    v_action := 'publish';
  elsif tg_op = 'UPDATE' and (v_old_safe -> 'status') is distinct from (v_new_safe -> 'status') then
    v_action := 'status_change';
  end if;
  v_entity_id := coalesce(
    v_new_safe ->> 'id', v_old_safe ->> 'id',
    v_new_safe ->> 'ticket_number', v_old_safe ->> 'ticket_number',
    v_new_safe ->> 'booking_code', v_old_safe ->> 'booking_code'
  );
  v_summary := case
    when v_action = 'create' then 'ایجاد رکورد جدید'
    when v_action = 'delete' then 'حذف رکورد'
    when v_action = 'status_change' then 'تغییر وضعیت'
    when v_action = 'role_change' then 'تغییر نقش کاربر'
    when v_action = 'publish' then 'تغییر وضعیت انتشار مقاله'
    else 'ویرایش اطلاعات'
  end;
  insert into public.admin_activity_logs (
    actor_id, actor_name, actor_role, action, entity, entity_id,
    summary, changed_fields, old_values, new_values
  ) values (
    v_actor_id, coalesce(nullif(v_actor_name, ''), 'مدیر'), v_actor_role,
    v_action, tg_table_name, v_entity_id, v_summary, v_changed_fields,
    v_old_safe, v_new_safe
  );
  if tg_op = 'DELETE' then return old; else return new; end if;
end;
$function$

-- [17/63] claim_booking_email_events(p_limit integer)
-- عنوان فارسی: claim booking email events
-- کاربرد: برداشتن دسته‌ای از ایمیل‌های رزروِ آماده ارسال یا گیرکرده در پردازش، برای اجرای امن صف ارسال.
CREATE OR REPLACE FUNCTION public.claim_booking_email_events(p_limit integer DEFAULT 15)
 RETURNS TABLE(id bigint, booking_id bigint, event_type text, payload jsonb, attempt_count integer)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
  with picked as (
    select e.id from public.booking_email_events e
    where ((e.status='pending' and e.next_attempt_at<=now()) or (e.status='processing' and e.claimed_at<now()-interval '15 minutes'))
    order by e.created_at,e.id for update skip locked limit greatest(1,least(coalesce(p_limit,15),50))
  )
  update public.booking_email_events e set status='processing',claimed_at=now(),attempt_count=e.attempt_count+1
  from picked where e.id=picked.id
  returning e.id,e.booking_id,e.event_type,e.payload,e.attempt_count;
$function$

-- [18/63] complete_test_payment(p_attempt_id uuid)
-- عنوان فارسی: complete test payment
-- کاربرد: تکمیل پرداخت آزمایشی و به‌روزرسانی وضعیت تلاش پرداخت و رزرو مرتبط؛ بدون اتصال به درگاه واقعی.
CREATE OR REPLACE FUNCTION public.complete_test_payment(p_attempt_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_user_id uuid;
  v_booking_id bigint;
  v_stay_id integer;
  v_attempt_amount bigint;
  v_attempt_status text;
    v_attempt_provider text;
  v_booking_status text;
  v_booking_amount bigint;
  v_expires_at timestamptz;
  v_check_in date;
  v_check_out date;
  v_payment_reference text;
  v_paid_at timestamptz;
  v_cancelled_count integer := 0;
BEGIN
  v_user_id := auth.uid();

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'ابتدا وارد حساب کاربری شوید.';
  END IF;

  SELECT pa.booking_id, pa.amount, pa.status, pa.provider
  INTO v_booking_id, v_attempt_amount, v_attempt_status, v_attempt_provider
  FROM public.payment_attempts pa
  WHERE pa.id = p_attempt_id
    AND pa.user_id = v_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'تلاش پرداخت پیدا نشد.';
  END IF;

  SELECT b.stay_id INTO v_stay_id
  FROM public.bookings b
  WHERE b.id = v_booking_id
    AND b.user_id = v_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'رزرو معتبر نیست.';
  END IF;

  -- Serialize all payment confirmations for this stay.
  PERFORM pg_advisory_xact_lock(
    hashtextextended('approve_booking:' || v_stay_id::text, 0)
  );

  SELECT b.status, b.total_amount, b.expires_at, b.check_in, b.check_out
  INTO v_booking_status, v_booking_amount, v_expires_at, v_check_in, v_check_out
  FROM public.bookings b
  WHERE b.id = v_booking_id
    AND b.user_id = v_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'رزرو معتبر نیست.';
  END IF;

  SELECT pa.status INTO v_attempt_status
  FROM public.payment_attempts pa
  WHERE pa.id = p_attempt_id
    AND pa.booking_id = v_booking_id
    AND pa.user_id = v_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'تلاش پرداخت معتبر نیست.';
  END IF;

  IF v_attempt_provider IS DISTINCT FROM 'test_gateway' THEN
    RAISE EXCEPTION 'This function only supports test_gateway attempts.';
  END IF;
  IF v_attempt_status <> 'pending' THEN
    RAISE EXCEPTION 'این تلاش پرداخت قبلاً تعیین تکلیف شده است.';
  END IF;

  IF v_booking_status <> 'pending_payment' THEN
    RAISE EXCEPTION 'رزرو در وضعیت قابل پرداخت نیست.';
  END IF;

  IF v_expires_at IS NULL OR v_expires_at <= now() THEN
    RAISE EXCEPTION 'مهلت پرداخت به پایان رسیده است.';
  END IF;

  IF v_attempt_amount <> v_booking_amount THEN
    RAISE EXCEPTION 'مبلغ پرداخت با مبلغ رزرو مطابقت ندارد.';
  END IF;

  -- Final availability check at the moment of payment.
  IF EXISTS (
    SELECT 1
    FROM public.bookings b
    WHERE b.stay_id = v_stay_id
      AND b.id <> v_booking_id
      AND b.status IN ('paid', 'checked_in')
      AND b.check_in < v_check_out
      AND b.check_out > v_check_in
  ) THEN
    RAISE EXCEPTION 'این بازه زمانی هم‌اکنون توسط رزرو قطعی دیگری اشغال شده است.';
  END IF;

  v_payment_reference :=
    'TEST-' || upper(replace(gen_random_uuid()::text, '-', ''));
  v_paid_at := now();

  UPDATE public.payment_attempts
  SET status = 'succeeded',
      payment_reference = v_payment_reference,
      completed_at = v_paid_at
  WHERE id = p_attempt_id;

  UPDATE public.bookings
  SET status = 'paid',
      payment_reference = v_payment_reference,
      paid_at = v_paid_at,
      updated_at = v_paid_at
  WHERE id = v_booking_id;

  -- A successful payment cancels every overlapping request that is not already confirmed.
  UPDATE public.bookings
  SET status = 'cancelled_by_host',
      cancelled_at = v_paid_at,
      cancellation_reason = 'این بازه زمانی به دلیل نهایی شدن رزرو دیگری در دسترس نیست.',
      updated_at = v_paid_at
  WHERE stay_id = v_stay_id
    AND id <> v_booking_id
    AND status IN ('pending_approval', 'pending_payment')
    AND check_in < v_check_out
    AND check_out > v_check_in;

  GET DIAGNOSTICS v_cancelled_count = ROW_COUNT;

  UPDATE public.payment_attempts pa
  SET status = 'cancelled',
      completed_at = v_paid_at
  WHERE pa.status = 'pending'
    AND pa.booking_id IN (
      SELECT b.id
      FROM public.bookings b
      WHERE b.stay_id = v_stay_id
        AND b.id <> v_booking_id
        AND b.status = 'cancelled_by_host'
        AND b.cancelled_at = v_paid_at
    );

  RETURN jsonb_build_object(
    'success', true,
    'booking_id', v_booking_id,
    'attempt_id', p_attempt_id,
    'payment_reference', v_payment_reference,
    'amount', v_booking_amount,
    'paid_at', v_paid_at,
    'booking_status', 'paid',
    'payment_status', 'succeeded',
    'cancelled_overlapping_requests', v_cancelled_count
  );
END;
$function$

-- [19/63] create_admin_task(p_title text, p_assigned_to uuid, p_priority text, p_description text, p_due_at timestamp with time zone)
-- عنوان فارسی: create admin task
-- کاربرد: ایجاد وظیفه مدیریتی و تعیین مسئول، اولویت، توضیحات و زمان سررسید.
CREATE OR REPLACE FUNCTION public.create_admin_task(p_title text, p_assigned_to uuid, p_priority text DEFAULT 'medium'::text, p_description text DEFAULT NULL::text, p_due_at timestamp with time zone DEFAULT NULL::timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  created_task public.tasks;
begin
  if not public.is_task_manager() then
    raise exception 'Only owner or admin can create tasks';
  end if;

  if p_title is null or char_length(btrim(p_title)) not between 1 and 180 then
    raise exception 'Task title must be between 1 and 180 characters';
  end if;

  if p_priority not in ('low', 'medium', 'high', 'urgent') then
    raise exception 'Invalid task priority';
  end if;

  if not public.is_active_task_staff(p_assigned_to) then
    raise exception 'Assignee must be an active team member';
  end if;

  insert into public.tasks (
    title, description, priority, assigned_to, created_by, due_at
  )
  values (
    btrim(p_title), nullif(btrim(p_description), ''), p_priority,
    p_assigned_to, (select auth.uid()), p_due_at
  )
  returning * into created_task;

  return to_jsonb(created_task);
end;
$function$

-- [20/63] create_booking(p_stay_id integer, p_check_in date, p_check_out date, p_guest_count integer)
-- عنوان فارسی: create booking
-- کاربرد: ایجاد درخواست رزرو با محاسبه قیمت، کنترل ظرفیت و تداخل تاریخ و ذخیره جزئیات قیمت در رکورد رزرو.
CREATE OR REPLACE FUNCTION public.create_booking(p_stay_id integer, p_check_in date, p_check_out date, p_guest_count integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_price JSONB;
    v_booking_id BIGINT;
    v_booking_code TEXT;
    v_total_amount BIGINT;
    v_auto_booking_enabled BOOLEAN;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'برای ثبت رزرو باید وارد حساب کاربری شوید.';
    END IF;

    IF p_stay_id IS NULL
       OR p_check_in IS NULL
       OR p_check_out IS NULL
       OR p_guest_count IS NULL THEN
        RAISE EXCEPTION 'تمام اطلاعات رزرو الزامی هستند.';
    END IF;

    PERFORM pg_advisory_xact_lock(hashtextextended('approve_booking:' || p_stay_id::text, 0));
    PERFORM 1 FROM public.stays WHERE id = p_stay_id FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'اقامتگاه موردنظر پیدا نشد.';
    END IF;

    v_price := public.calculate_stay_price(
        p_stay_id,
        p_check_in,
        p_check_out,
        p_guest_count
    );

    v_total_amount := (v_price ->> 'total_amount')::BIGINT;

    -- فقط رزروهای قطعی تاریخ را مسدود می‌کنند
    IF EXISTS (
        SELECT 1
        FROM public.bookings b
        WHERE b.stay_id = p_stay_id
          AND b.status IN ('paid', 'checked_in')
          AND b.check_in < p_check_out
          AND b.check_out > p_check_in
    ) THEN
        RAISE EXCEPTION
            'این اقامتگاه در تاریخ انتخاب‌شده در دسترس نیست.';
    END IF;

    INSERT INTO public.bookings (
        stay_id,
        user_id,
        check_in,
        check_out,
        guest_count,
        base_price_per_night,
        base_amount,
        weekend_markup_amount,
        holiday_markup_amount,
        extra_guest_amount,
        discount_amount,
        total_amount,
        weekend_markup_percent,
        holiday_markup_percent,
        extra_guest_price_per_night,
        status
    )
    VALUES (
        p_stay_id,
        auth.uid(),
        p_check_in,
        p_check_out,
        p_guest_count,
        (v_price ->> 'base_price_per_night')::BIGINT,
        (v_price ->> 'base_amount')::BIGINT,
        (v_price ->> 'weekend_markup_amount')::BIGINT,
        (v_price ->> 'holiday_markup_amount')::BIGINT,
        (v_price ->> 'extra_guest_amount')::BIGINT,
        (v_price ->> 'discount_amount')::BIGINT,
        v_total_amount,
        (v_price ->> 'weekend_markup_percent')::NUMERIC,
        (v_price ->> 'holiday_markup_percent')::NUMERIC,
        (v_price ->> 'extra_guest_price_per_night')::BIGINT,
        'pending_approval'
    )
    RETURNING id, booking_code
    INTO v_booking_id, v_booking_code;

    -- بررسی فعال بودن اتوماسیون
    SELECT auto_booking_enabled
    INTO v_auto_booking_enabled
    FROM public.settings
    WHERE id = 1;

    -- ایجاد پنجره ۱۵ دقیقه‌ای در صورت نیاز
    IF COALESCE(v_auto_booking_enabled, FALSE) THEN
        INSERT INTO public.auto_booking_batches (
            stay_id
        )
        VALUES (
            p_stay_id
        )
        ON CONFLICT (stay_id) DO NOTHING;
    END IF;

    RETURN jsonb_build_object(
        'success', TRUE,
        'booking_id', v_booking_id,
        'booking_code', v_booking_code,
        'status', 'pending_approval',
        'price', v_price
    );
END;
$function$

-- [21/63] create_city(p_name text, p_slug text, p_image_url text, p_is_northern boolean)
-- عنوان فارسی: create city
-- کاربرد: ایجاد شهر جدید با نام، شناسه متنی، تصویر و تعیین اینکه شهر در دسته شهرهای شمالی است یا نه.
CREATE OR REPLACE FUNCTION public.create_city(p_name text, p_slug text, p_image_url text DEFAULT NULL::text, p_is_northern boolean DEFAULT false)
 RETURNS cities
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE v_city public.cities%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role IN ('admin','owner') AND p.is_active IS TRUE
  ) THEN
    RAISE EXCEPTION 'Only authenticated active admin or owner users can manage cities'
      USING ERRCODE='42501';
  END IF;
  IF p_name IS NULL OR btrim(p_name)='' OR p_slug IS NULL OR btrim(p_slug)='' THEN
    RAISE EXCEPTION 'City name and slug are required' USING ERRCODE='22023';
  END IF;
  INSERT INTO public.cities(name,slug,image_url,is_northern)
  VALUES(btrim(p_name),btrim(p_slug),NULLIF(btrim(p_image_url),''),COALESCE(p_is_northern,false))
  RETURNING * INTO v_city;
  RETURN v_city;
EXCEPTION WHEN unique_violation THEN
  RAISE EXCEPTION 'A city with this slug already exists' USING ERRCODE='23505';
END;
$function$

-- [22/63] create_payment_attempt(p_booking_id bigint)
-- عنوان فارسی: create payment attempt
-- کاربرد: ایجاد رکورد تلاش پرداخت برای رزرو متعلق به کاربر و کنترل وضعیت و مبلغ قابل پرداخت.
CREATE OR REPLACE FUNCTION public.create_payment_attempt(p_booking_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
v_user_id UUID;
v_booking RECORD;
v_attempt RECORD;
BEGIN
-- احراز هویت
v_user_id := auth.uid();

IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'ابتدا وارد حساب کاربری شوید.';
END IF;

-- قفل رزرو برای جلوگیری از درخواست‌های هم‌زمان
SELECT
    b.id,
    b.user_id,
    b.status,
    b.total_amount,
    b.expires_at
INTO v_booking
FROM public.bookings b
WHERE b.id = p_booking_id
FOR UPDATE;

IF NOT FOUND THEN
    RAISE EXCEPTION 'رزرو موردنظر پیدا نشد.';
END IF;

-- بررسی مالکیت
IF v_booking.user_id <> v_user_id THEN
    RAISE EXCEPTION 'اجازه پرداخت این رزرو را ندارید.';
END IF;

-- بررسی وضعیت رزرو
IF v_booking.status <> 'pending_payment' THEN
    RAISE EXCEPTION 'این رزرو در وضعیت قابل پرداخت نیست.';
END IF;

-- بررسی مهلت پرداخت
IF v_booking.expires_at IS NULL
   OR v_booking.expires_at <= NOW() THEN
    RAISE EXCEPTION 'مهلت پرداخت این رزرو به پایان رسیده است.';
END IF;

-- بازیابی تلاش پرداخت فعال قبلی
SELECT
    pa.id,
    pa.amount,
    pa.status
INTO v_attempt
FROM public.payment_attempts pa
WHERE pa.booking_id = p_booking_id
  AND pa.status = 'pending'
LIMIT 1;

IF FOUND THEN
    RETURN JSONB_BUILD_OBJECT(
        'success', TRUE,
        'reused', TRUE,
        'attempt_id', v_attempt.id,
        'booking_id', v_booking.id,
        'amount', v_attempt.amount,
        'status', v_attempt.status
    );
END IF;

-- ایجاد تلاش پرداخت جدید
INSERT INTO public.payment_attempts (
    booking_id,
    user_id,
    provider,
    amount,
    status
)
VALUES (
    v_booking.id,
    v_user_id,
    'test_gateway',
    v_booking.total_amount,
    'pending'
)
RETURNING id, amount, status
INTO v_attempt;

RETURN JSONB_BUILD_OBJECT(
    'success', TRUE,
    'reused', FALSE,
    'attempt_id', v_attempt.id,
    'booking_id', v_booking.id,
    'amount', v_attempt.amount,
    'status', v_attempt.status
);
END;
$function$

-- [23/63] create_stay_review(p_stay_id integer, p_rating integer, p_comment text)
-- عنوان فارسی: create stay review
-- کاربرد: ثبت امتیاز و نظر کاربر برای اقامتگاه با کنترل ورود کاربر و اعتبارسنجی نظر.
CREATE OR REPLACE FUNCTION public.create_stay_review(p_stay_id integer, p_rating integer, p_comment text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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

  perform public.refresh_stay_review_stats(p_stay_id);

  return jsonb_build_object('success', true, 'review_id', v_review_id);
exception
  when unique_violation then
    raise exception 'شما قبلاً برای این اقامتگاه نظر ثبت کرده‌اید.';
end;
$function$

-- [24/63] delete_admin_task(p_task_id bigint)
-- عنوان فارسی: delete admin task
-- کاربرد: حذف وظیفه مدیریتی پس از بررسی مجوز مدیریت وظایف.
CREATE OR REPLACE FUNCTION public.delete_admin_task(p_task_id bigint)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not public.is_task_manager() then
    raise exception 'Only owner or admin can delete tasks';
  end if;

  delete from public.tasks where id = p_task_id;

  if not found then
    raise exception 'Task not found';
  end if;

  return true;
end;
$function$

-- [25/63] delete_city(p_city_id integer)
-- عنوان فارسی: delete city
-- کاربرد: حذف شهر با کنترل دسترسی مدیر/مالک و اعتبارسنجی شناسه شهر.
CREATE OR REPLACE FUNCTION public.delete_city(p_city_id integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role IN ('admin','owner') AND p.is_active IS TRUE
  ) THEN
    RAISE EXCEPTION 'Only authenticated active admin or owner users can manage cities'
      USING ERRCODE='42501';
  END IF;
  IF p_city_id IS NULL THEN RAISE EXCEPTION 'City ID is required' USING ERRCODE='22023'; END IF;
  DELETE FROM public.cities WHERE id=p_city_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'City not found' USING ERRCODE='P0002'; END IF;
  RETURN true;
EXCEPTION WHEN foreign_key_violation THEN
  RAISE EXCEPTION 'This city is referenced by other records and cannot be deleted'
    USING ERRCODE='23503';
END;
$function$

-- [26/63] enqueue_booking_email_event(p_booking_id bigint, p_event_type text, p_event_key text)
-- عنوان فارسی: enqueue booking email event
-- کاربرد: افزودن رویداد ایمیل رزرو به صف ارسال؛ کلید یکتا مانع ثبت تکراری یک رویداد می‌شود.
CREATE OR REPLACE FUNCTION public.enqueue_booking_email_event(p_booking_id bigint, p_event_type text, p_event_key text)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ insert into public.booking_email_events(booking_id,event_type,event_key) values(p_booking_id,p_event_type,p_event_key) on conflict(event_key) do nothing; $function$

-- [27/63] expire_pending_bookings()
-- عنوان فارسی: expire pending bookings
-- کاربرد: پیداکردن و منقضی‌کردن رزروهای پرداخت‌نشده‌ای که مهلتشان تمام شده، با پردازش دسته‌ای و کنترل قفل رزرو.
CREATE OR REPLACE FUNCTION public.expire_pending_bookings()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_stay_id INTEGER;
    v_expired_count INTEGER := 0;
    v_batch_count INTEGER;
    v_now TIMESTAMPTZ := NOW();
BEGIN
    FOR v_stay_id IN
        SELECT DISTINCT stay_id
        FROM public.bookings
        WHERE status = 'pending_payment'
          AND expires_at IS NOT NULL
          AND expires_at <= v_now
        ORDER BY stay_id
    LOOP

        -- هماهنگی با تأیید و پرداخت
        PERFORM pg_advisory_xact_lock(
            hashtextextended(
                'approve_booking:' || v_stay_id::TEXT,
                0
            )
        );

        -- انقضای پرداخت‌های سررسیدشده
        UPDATE public.bookings
        SET
            status = 'expired',
            cancellation_reason = 'مهلت پرداخت ۳۰ دقیقه‌ای به پایان رسید',
            updated_at = v_now
        WHERE stay_id = v_stay_id
          AND status = 'pending_payment'
          AND expires_at IS NOT NULL
          AND expires_at <= v_now;

        GET DIAGNOSTICS v_batch_count = ROW_COUNT;
        UPDATE public.payment_attempts pa
        SET status = 'cancelled', completed_at = v_now
        WHERE pa.status = 'pending'
          AND pa.booking_id IN (
              SELECT b.id FROM public.bookings b
              WHERE b.stay_id = v_stay_id
                AND b.status = 'expired'
                AND b.cancellation_reason = 'مهلت پرداخت ۳۰ دقیقه‌ای به پایان رسید'
          );

        v_expired_count := v_expired_count + v_batch_count;

        -- اگر درخواست معلق دیگری وجود دارد،
        -- پردازش مجدد را فوراً در صف قرار بده.
        IF v_batch_count > 0
           AND EXISTS (
               SELECT 1
               FROM public.bookings
               WHERE stay_id = v_stay_id
                 AND status = 'pending_approval'
           )
           AND EXISTS (
               SELECT 1
               FROM public.settings
               WHERE id = 1
                 AND auto_booking_enabled = TRUE
           )
        THEN
            INSERT INTO public.auto_booking_batches (
                stay_id,
                started_at,
                process_at
            )
            VALUES (
                v_stay_id,
                v_now,
                v_now
            )
            ON CONFLICT (stay_id)
            DO UPDATE SET
                process_at = LEAST(
                    public.auto_booking_batches.process_at,
                    EXCLUDED.process_at
                );
        END IF;

    END LOOP;

    RETURN v_expired_count;
END;
$function$

-- [28/63] get_admin_customers()
-- عنوان فارسی: get admin customers
-- کاربرد: دریافت فهرست مشتریان برای پنل مدیریت، با اجازه مشاهده برای مدیران مجاز و حساب دمو.
CREATE OR REPLACE FUNCTION public.get_admin_customers()
 RETURNS TABLE(id uuid, full_name text, phone text, is_active boolean, created_at timestamp with time zone, bookings_count bigint, transactions_count bigint, successful_payments_count bigint, total_paid_amount numeric, last_payment_at timestamp with time zone)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not (public.can_manage_stays() or public.is_read_only_viewer()) then
    raise exception 'شما دسترسی مشاهده مشتریان را ندارید.';
  end if;

  return query
  select
    p.id,
    coalesce(nullif(btrim(p.full_name), ''), 'بدون نام')::text,
    p.phone,
    p.is_active,
    p.created_at,
    (select count(*) from public.bookings b where b.user_id = p.id),
    (select count(*) from public.payment_attempts pa where pa.user_id = p.id),
    (select count(*) from public.payment_attempts pa where pa.user_id = p.id and pa.status = 'succeeded'),
    coalesce((
      select sum(pa.amount)
      from public.payment_attempts pa
      where pa.user_id = p.id and pa.status = 'succeeded'
    ), 0),
    (select max(pa.completed_at) from public.payment_attempts pa where pa.user_id = p.id and pa.status = 'succeeded')
  from public.profiles p
  where p.role = 'customer'
  order by p.created_at desc, p.id;
end;
$function$

-- [29/63] get_admin_stay_reviews()
-- عنوان فارسی: get admin stay reviews
-- کاربرد: دریافت فهرست نظرات اقامتگاه‌ها برای پنل مدیریت و مشاهده توسط حساب دمو.
CREATE OR REPLACE FUNCTION public.get_admin_stay_reviews()
 RETURNS TABLE(id integer, stay_id integer, stay_title text, user_id uuid, user_name text, avatar_url text, rating integer, comment text, created_at timestamp without time zone, is_verified boolean, is_visible boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not (public.can_manage_stays() or public.is_read_only_viewer()) then
    raise exception 'شما دسترسی مدیریت نظرات را ندارید.';
  end if;

  return query
  select
    r.id,
    r.stay_id,
    s.title::text,
    r.user_id,
    coalesce(nullif(btrim(p.full_name), ''), 'کاربر مکانو')::text,
    p.avatar_url,
    r.rating,
    r.comment,
    r.created_at,
    exists (
      select 1
      from public.bookings b
      where b.stay_id = r.stay_id
        and b.user_id = r.user_id
        and b.status = 'completed'
    ),
    r.is_visible
  from public.reviews r
  join public.stays s on s.id = r.stay_id
  left join public.profiles p on p.id = r.user_id
  order by r.created_at desc, r.id desc;
end;
$function$

-- [30/63] get_admin_support_tickets()
-- عنوان فارسی: get admin support tickets
-- کاربرد: دریافت فهرست تیکت‌های پشتیبانی و اطلاعات خلاصه آن‌ها برای پنل مدیریت.
CREATE OR REPLACE FUNCTION public.get_admin_support_tickets()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_result jsonb;
begin
  if not (public.is_active_support_staff() or public.is_read_only_viewer()) then
    raise exception 'شما دسترسی مشاهده پیام‌های پشتیبانی را ندارید.';
  end if;

  select coalesce(jsonb_agg(x.item order by x.updated_at desc), '[]'::jsonb)
  into v_result
  from (
    select t.updated_at,
      jsonb_build_object(
        'id', t.id, 'ticket_number', t.ticket_number, 'user_id', t.user_id,
        'full_name', t.full_name, 'email', t.email, 'subject', t.subject,
        'source', t.source, 'status', t.status, 'priority', t.priority,
        'created_at', t.created_at, 'updated_at', t.updated_at,
        'last_message', (select m.message from public.support_ticket_messages m where m.ticket_id=t.id order by m.created_at desc limit 1),
        'last_sender_type', (select m.sender_type from public.support_ticket_messages m where m.ticket_id=t.id order by m.created_at desc limit 1),
        'message_count', (select count(*) from public.support_ticket_messages m where m.ticket_id=t.id)
      ) as item
    from public.support_tickets t
  ) x;
  return v_result;
end;
$function$

-- [31/63] get_admin_tasks()
-- عنوان فارسی: get admin tasks
-- کاربرد: دریافت وظایف پنل مدیریت بر اساس سطح دسترسی کاربر.
CREATE OR REPLACE FUNCTION public.get_admin_tasks()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  result jsonb;
  current_user_id uuid := (select auth.uid());
begin
  if not (public.is_active_task_staff() or public.is_read_only_viewer()) then
    raise exception 'You are not allowed to view tasks';
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', t.id,
        'title', t.title,
        'description', t.description,
        'status', t.status,
        'priority', t.priority,
        'assigned_to', t.assigned_to,
        'created_by', t.created_by,
        'due_at', t.due_at,
        'completed_at', t.completed_at,
        'created_at', t.created_at,
        'updated_at', t.updated_at,
        'assignee', jsonb_build_object('id', assignee.id, 'full_name', assignee.full_name, 'role', assignee.role, 'avatar_url', assignee.avatar_url),
        'creator', jsonb_build_object('id', creator.id, 'full_name', creator.full_name, 'role', creator.role, 'avatar_url', creator.avatar_url)
      )
      order by
        case t.status when 'in_progress' then 1 when 'todo' then 2 when 'done' then 3 when 'cancelled' then 4 else 5 end,
        t.due_at nulls last,
        t.created_at desc
    ),
    '[]'::jsonb
  )
  into result
  from public.tasks t
  join public.profiles assignee on assignee.id = t.assigned_to
  join public.profiles creator on creator.id = t.created_by
  where public.is_read_only_viewer() or public.is_task_manager() or t.assigned_to = current_user_id;

  return result;
end;
$function$

-- [32/63] get_admin_transactions()
-- عنوان فارسی: get admin transactions
-- کاربرد: دریافت فهرست تراکنش‌ها و تلاش‌های پرداخت برای پنل مدیریت.
CREATE OR REPLACE FUNCTION public.get_admin_transactions()
 RETURNS TABLE(id uuid, booking_id bigint, booking_code text, stay_id integer, stay_title text, user_id uuid, customer_name text, customer_phone text, amount bigint, provider text, status text, payment_reference text, failure_reason text, created_at timestamp with time zone, completed_at timestamp with time zone, check_in date, check_out date)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not (public.can_manage_stays() or public.is_read_only_viewer()) then
    raise exception 'شما دسترسی مشاهده تراکنش‌ها را ندارید.';
  end if;

  return query
  select
    pa.id,
    pa.booking_id,
    b.booking_code,
    b.stay_id,
    s.title::text,
    pa.user_id,
    coalesce(nullif(btrim(p.full_name), ''), 'کاربر مکانو')::text,
    p.phone,
    pa.amount,
    pa.provider,
    pa.status,
    pa.payment_reference,
    pa.failure_reason,
    pa.created_at,
    pa.completed_at,
    b.check_in,
    b.check_out
  from public.payment_attempts pa
  join public.bookings b on b.id = pa.booking_id
  join public.stays s on s.id = b.stay_id
  left join public.profiles p on p.id = pa.user_id
  order by pa.created_at desc, pa.id desc;
end;
$function$

-- [33/63] get_admin_user_directory()
-- عنوان فارسی: get admin user directory
-- کاربرد: دریافت فهرست کاربران و اطلاعات نقش/وضعیت آن‌ها برای مدیریت کاربران.
CREATE OR REPLACE FUNCTION public.get_admin_user_directory()
 RETURNS TABLE(id uuid, email text, full_name text, phone text, role text, is_active boolean, can_manage_users boolean, can_manage_roles boolean, created_at timestamp with time zone, bookings_count bigint, transactions_count bigint, successful_payments_count bigint, total_paid_amount numeric, last_payment_at timestamp with time zone)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_actor public.profiles%rowtype;
BEGIN
  SELECT * INTO v_actor
  FROM public.profiles p
  WHERE p.id = (SELECT auth.uid()) AND p.is_active IS TRUE;

  IF NOT FOUND OR NOT (
    v_actor.role IN ('owner', 'demo')
    OR (v_actor.role = 'admin' AND (v_actor.can_manage_users OR v_actor.can_manage_roles))
  ) THEN
    RAISE EXCEPTION 'شما اجازه مشاهده فهرست کاربران را ندارید.';
  END IF;

  RETURN QUERY
  SELECT
    p.id,
    u.email::text,
    COALESCE(NULLIF(BTRIM(p.full_name), ''), 'بدون نام')::text,
    p.phone,
    p.role,
    p.is_active,
    (p.role = 'owner' OR p.can_manage_users),
    (p.role = 'owner' OR p.can_manage_roles),
    p.created_at,
    (SELECT count(*) FROM public.bookings b WHERE b.user_id = p.id),
    (SELECT count(*) FROM public.payment_attempts pa WHERE pa.user_id = p.id),
    (SELECT count(*) FROM public.payment_attempts pa WHERE pa.user_id = p.id AND pa.status = 'succeeded'),
    COALESCE((SELECT sum(pa.amount) FROM public.payment_attempts pa WHERE pa.user_id = p.id AND pa.status = 'succeeded'), 0),
    (SELECT max(pa.completed_at) FROM public.payment_attempts pa WHERE pa.user_id = p.id AND pa.status = 'succeeded')
  FROM public.profiles p
  JOIN auth.users u ON u.id = p.id
  ORDER BY
    CASE p.role WHEN 'owner' THEN 1 WHEN 'admin' THEN 2 WHEN 'developer' THEN 3 WHEN 'blogger' THEN 4 ELSE 5 END,
    p.created_at DESC;
END;
$function$

-- [34/63] get_my_support_tickets()
-- عنوان فارسی: get my support tickets
-- کاربرد: دریافت تیکت‌های پشتیبانی متعلق به کاربر واردشده.
CREATE OR REPLACE FUNCTION public.get_my_support_tickets()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_result jsonb;
begin
  if (select auth.uid()) is null then
    raise exception 'برای مشاهده درخواست‌ها ابتدا وارد حساب کاربری شوید.';
  end if;

  select coalesce(jsonb_agg(x.item order by x.updated_at desc), '[]'::jsonb)
  into v_result
  from (
    select t.updated_at,
      jsonb_build_object(
        'id', t.id, 'ticket_number', t.ticket_number, 'subject', t.subject,
        'source', t.source, 'status', t.status, 'priority', t.priority,
        'created_at', t.created_at, 'updated_at', t.updated_at,
        'last_message', (select m.message from public.support_ticket_messages m where m.ticket_id=t.id order by m.created_at desc limit 1),
        'message_count', (select count(*) from public.support_ticket_messages m where m.ticket_id=t.id)
      ) as item
    from public.support_tickets t
    where t.user_id = (select auth.uid())
  ) x;
  return v_result;
end;
$function$

-- [35/63] get_my_transactions()
-- عنوان فارسی: get my transactions
-- کاربرد: دریافت تراکنش‌ها و تلاش‌های پرداخت مربوط به کاربر واردشده.
CREATE OR REPLACE FUNCTION public.get_my_transactions()
 RETURNS TABLE(id uuid, booking_id bigint, booking_code text, stay_id integer, stay_title text, amount bigint, provider text, status text, payment_reference text, failure_reason text, created_at timestamp with time zone, completed_at timestamp with time zone, check_in date, check_out date)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'ابتدا وارد حساب کاربری شوید.';
  end if;

  return query
  select
    pa.id,
    pa.booking_id,
    b.booking_code,
    b.stay_id,
    s.title::text,
    pa.amount,
    pa.provider,
    pa.status,
    pa.payment_reference,
    pa.failure_reason,
    pa.created_at,
    pa.completed_at,
    b.check_in,
    b.check_out
  from public.payment_attempts pa
  join public.bookings b on b.id = pa.booking_id
  join public.stays s on s.id = b.stay_id
  where pa.user_id = v_user_id
  order by pa.created_at desc, pa.id desc;
end;
$function$

-- [36/63] get_stay_reviews(p_stay_id integer)
-- عنوان فارسی: get stay reviews
-- کاربرد: دریافت نظرات قابل‌نمایش یک اقامتگاه به همراه مشخصات نمایشی نویسنده و نشان مرتبط با رزرو.
CREATE OR REPLACE FUNCTION public.get_stay_reviews(p_stay_id integer)
 RETURNS TABLE(id integer, rating integer, comment text, created_at timestamp without time zone, user_name text, avatar_url text, is_verified boolean, is_own boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
    and r.is_visible is true
  order by r.created_at desc, r.id desc;
$function$

-- [37/63] get_stay_unavailable_dates(p_stay_id integer)
-- عنوان فارسی: get stay unavailable dates
-- کاربرد: دریافت بازه‌های تاریخ اشغال اقامتگاه بر اساس رزروهای پرداخت‌شده یا ورودثبت‌شده.
CREATE OR REPLACE FUNCTION public.get_stay_unavailable_dates(p_stay_id integer)
 RETURNS TABLE(check_in date, check_out date)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select b.check_in, b.check_out
  from public.bookings as b
  where b.stay_id = p_stay_id
    and b.status in ('paid', 'checked_in')
    and b.check_out > current_date
  order by b.check_in;
$function$

-- [38/63] get_support_ticket_detail(p_ticket_id uuid)
-- عنوان فارسی: get support ticket detail
-- کاربرد: دریافت جزئیات یک تیکت و پیام‌های آن؛ دسترسی برای صاحب تیکت یا نیروی مجاز پشتیبانی است.
CREATE OR REPLACE FUNCTION public.get_support_ticket_detail(p_ticket_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_ticket public.support_tickets%rowtype;
  v_messages jsonb;
  v_is_staff boolean := (public.is_active_support_staff() OR public.is_read_only_viewer());
begin
  select * into v_ticket from public.support_tickets where id = p_ticket_id;
  if not found then raise exception 'درخواست پشتیبانی پیدا نشد.'; end if;
  if not v_is_staff and (select auth.uid()) is distinct from v_ticket.user_id then
    raise exception 'شما اجازه مشاهده این درخواست را ندارید.';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', m.id, 'sender_id', m.sender_id, 'sender_type', m.sender_type,
    'message', m.message, 'created_at', m.created_at,
    'sender_name', case when m.sender_type='staff' then 'پشتیبانی مکانو' else v_ticket.full_name end
  ) order by m.created_at), '[]'::jsonb)
  into v_messages
  from public.support_ticket_messages m where m.ticket_id = p_ticket_id;

  return jsonb_build_object(
    'ticket', jsonb_build_object(
      'id',v_ticket.id,'ticket_number',v_ticket.ticket_number,'user_id',v_ticket.user_id,
      'full_name',v_ticket.full_name,'email',v_ticket.email,'subject',v_ticket.subject,
      'source',v_ticket.source,'status',v_ticket.status,'priority',v_ticket.priority,
      'created_at',v_ticket.created_at,'updated_at',v_ticket.updated_at
    ),
    'messages',v_messages
  );
end;
$function$

-- [39/63] get_task_team_members()
-- عنوان فارسی: get task team members
-- کاربرد: دریافت اعضای تیم و اطلاعات لازم برای تخصیص وظایف.
CREATE OR REPLACE FUNCTION public.get_task_team_members()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  result jsonb;
begin
  if not (public.is_task_manager() or public.is_read_only_viewer()) then
    raise exception 'You are not allowed to view team members';
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', p.id,
        'full_name', p.full_name,
        'role', p.role,
        'avatar_url', p.avatar_url
      )
      order by
        case p.role
          when 'owner' then 1
          when 'admin' then 2
          when 'developer' then 3
          when 'blogger' then 4
          else 5
        end,
        p.full_name
    ),
    '[]'::jsonb
  )
  into result
  from public.profiles p
  where p.is_active is true
    and p.role in ('owner', 'admin', 'developer', 'blogger');

  return result;
end;
$function$

-- [40/63] handle_booking_email_event()
-- عنوان فارسی: handle booking email event
-- کاربرد: تریگر داخلی رزرو؛ با ایجاد رزرو یا تغییر وضعیت آن، رویداد ایمیل مناسب را به صف اضافه می‌کند.
CREATE OR REPLACE FUNCTION public.handle_booking_email_event()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_event_type text;
begin
  if tg_op='INSERT' then
    if new.status='pending_approval' then perform public.enqueue_booking_email_event(new.id,'booking_requested',new.id::text||':booking_requested'); end if;
    return new;
  end if;
  if old.status is not distinct from new.status then return new; end if;
  case new.status
    when 'pending_payment' then if old.status='pending_approval' then v_event_type:='booking_approved'; end if;
    when 'paid' then v_event_type:='booking_paid';
    when 'checked_in' then v_event_type:='booking_checked_in';
    when 'completed' then v_event_type:='booking_completed';
    when 'expired' then v_event_type:='booking_expired';
    when 'cancelled_by_guest' then v_event_type:='booking_cancelled_by_guest';
    when 'cancelled_by_host' then if old.status='pending_approval' then v_event_type:='booking_rejected'; else v_event_type:='booking_cancelled_by_host'; end if;
    when 'cancelled' then v_event_type:='booking_cancelled_by_host';
    else v_event_type:=null;
  end case;
  if v_event_type is not null then perform public.enqueue_booking_email_event(new.id,v_event_type,new.id::text||':'||v_event_type); end if;
  return new;
end;
$function$

-- [41/63] handle_new_user()
-- عنوان فارسی: handle new user
-- کاربرد: تریگر ثبت‌نام؛ هنگام ایجاد کاربر در Auth، پروفایل اولیه او را با نقش مشتری می‌سازد.
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
  INSERT INTO public.profiles (
    id,
    full_name,
    role
  )
  VALUES (
    NEW.id,
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'fullName'), ''),
    'customer'
  );

  RETURN NEW;
END;
$function$

-- [42/63] handle_payment_email_event()
-- عنوان فارسی: handle payment email event
-- کاربرد: تریگر پرداخت؛ در صورت ناموفق‌شدن تلاش پرداخت، رویداد ایمیل اطلاع‌رسانی را در صف قرار می‌دهد.
CREATE OR REPLACE FUNCTION public.handle_payment_email_event()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if new.status='failed' and old.status is distinct from new.status then
    perform public.enqueue_booking_email_event(new.booking_id,'payment_failed',new.booking_id::text||':payment_failed:'||new.id::text);
  end if;
  return new;
end;
$function$

-- [43/63] is_active_support_staff()
-- عنوان فارسی: is active support staff
-- کاربرد: بررسی می‌کند کاربر فعلی، عضو فعال تیم پشتیبانی با یکی از نقش‌های مجاز هست یا نه.
CREATE OR REPLACE FUNCTION public.is_active_support_staff()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.is_active IS TRUE
      AND p.role IN ('owner', 'admin', 'support', 'demo')
  );
$function$

-- [44/63] is_active_task_staff()
-- عنوان فارسی: is active task staff
-- کاربرد: بررسی می‌کند کاربر واردشده عضو فعال تیم مجاز برای مشاهده/کار با وظایف هست یا نه.
CREATE OR REPLACE FUNCTION public.is_active_task_staff()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.is_active IS TRUE
      AND p.role IN ('owner', 'admin', 'developer', 'blogger', 'demo')
  );
$function$

-- [45/63] is_active_task_staff(p_user_id uuid)
-- عنوان فارسی: is active task staff
-- کاربرد: بررسی فعال‌بودن یک کاربر مشخص و اینکه نقش او برای فعالیت در بخش وظایف مجاز است یا نه.
CREATE OR REPLACE FUNCTION public.is_active_task_staff(p_user_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select exists (
    select 1 from public.profiles p
    where p.id = p_user_id
      and p.is_active is true
      and p.role in ('owner', 'admin', 'developer', 'blogger')
  );
$function$

-- [46/63] is_article_manager()
-- عنوان فارسی: is article manager
-- کاربرد: بررسی می‌کند کاربر فعلی برای مدیریت مقالات و محتوای وبلاگ مجوز دارد یا نه.
CREATE OR REPLACE FUNCTION public.is_article_manager()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.is_active IS TRUE
      AND p.role IN ('owner', 'admin', 'developer', 'blogger', 'demo')
  );
$function$

-- [47/63] is_read_only_viewer()
-- عنوان فارسی: is read only viewer
-- کاربرد: بررسی می‌کند حساب فعلی فعال و از نوع دموِ فقط‌خواندنی است یا نه.
CREATE OR REPLACE FUNCTION public.is_read_only_viewer()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.role = 'demo'
      AND p.is_active IS TRUE
  );
$function$

-- [48/63] is_task_manager()
-- عنوان فارسی: is task manager
-- کاربرد: بررسی می‌کند کاربر فعلی مجوز مدیریتی لازم برای ایجاد یا حذف وظایف را دارد یا نه.
CREATE OR REPLACE FUNCTION public.is_task_manager()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.is_active IS TRUE
      AND p.role IN ('owner', 'admin', 'demo')
  );
$function$

-- [49/63] process_auto_booking_batch(p_stay_id integer)
-- عنوان فارسی: process auto booking batch
-- کاربرد: پردازش یک دسته رزرو خودکار برای اقامتگاه؛ درخواست‌های واجد شرایط را طبق تنظیمات و زمان‌بندی بررسی می‌کند.
CREATE OR REPLACE FUNCTION public.process_auto_booking_batch(p_stay_id integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_enabled BOOLEAN;
    v_batch public.auto_booking_batches%ROWTYPE;
    v_selected_ids BIGINT[];
    v_now TIMESTAMPTZ := NOW();
    v_next_process_at TIMESTAMPTZ;
    v_remaining_count INTEGER;
BEGIN
    IF p_stay_id IS NULL THEN
        RAISE EXCEPTION 'Stay ID is required';
    END IF;

    -- جلوگیری از تداخل با تأیید دستی و پرداخت
    PERFORM pg_advisory_xact_lock(
        hashtextextended('approve_booking:' || p_stay_id::TEXT, 0)
    );

    -- بررسی فعال بودن رزرو خودکار
    SELECT auto_booking_enabled
    INTO v_enabled
    FROM public.settings
    WHERE id = 1;

    IF NOT COALESCE(v_enabled, FALSE) THEN
        DELETE FROM public.auto_booking_batches
        WHERE stay_id = p_stay_id;

        RETURN jsonb_build_object(
            'success', FALSE,
            'reason', 'auto_booking_disabled'
        );
    END IF;

    -- بررسی وجود و زمان اجرای Batch
    SELECT *
    INTO v_batch
    FROM public.auto_booking_batches
    WHERE stay_id = p_stay_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'success', FALSE,
            'reason', 'batch_not_found'
        );
    END IF;

    IF v_batch.process_at > v_now THEN
        RETURN jsonb_build_object(
            'success', FALSE,
            'reason', 'batch_not_due',
            'process_at', v_batch.process_at
        );
    END IF;

    -- انتخاب بهترین ترکیب درخواست‌ها
    v_selected_ids :=
        public.select_optimal_bookings(p_stay_id);

    -- انتقال درخواست‌های منتخب به مرحله پرداخت
    IF COALESCE(array_length(v_selected_ids, 1), 0) > 0 THEN

        UPDATE public.bookings
        SET
            status = 'pending_payment',
            approved_at = v_now,
            expires_at = v_now + INTERVAL '30 minutes',
            updated_at = v_now
        WHERE id = ANY(v_selected_ids)
          AND stay_id = p_stay_id
          AND status = 'pending_approval';

    END IF;

    -- بررسی درخواست‌های باقی‌مانده
    SELECT COUNT(*)
    INTO v_remaining_count
    FROM public.bookings
    WHERE stay_id = p_stay_id
      AND status = 'pending_approval';

    IF v_remaining_count > 0 THEN

        -- اگر رزرو در انتظار پرداخت وجود دارد،
        -- بررسی بعدی را به زمان انقضای آن موکول کن.
        SELECT MIN(expires_at)
        INTO v_next_process_at
        FROM public.bookings
        WHERE stay_id = p_stay_id
          AND status = 'pending_payment'
          AND expires_at > v_now;

        IF v_next_process_at IS NULL THEN
            v_next_process_at := v_now + INTERVAL '15 minutes';
        END IF;

        UPDATE public.auto_booking_batches
        SET
            started_at = v_now,
            process_at = v_next_process_at
        WHERE stay_id = p_stay_id;

    ELSE

        DELETE FROM public.auto_booking_batches
        WHERE stay_id = p_stay_id;

        v_next_process_at := NULL;

    END IF;

    RETURN jsonb_build_object(
        'success', TRUE,
        'stay_id', p_stay_id,
        'selected_booking_ids', COALESCE(v_selected_ids, ARRAY[]::BIGINT[]),
        'remaining_requests', v_remaining_count,
        'next_process_at', v_next_process_at
    );
END;
$function$

-- [50/63] process_due_auto_booking_batches()
-- عنوان فارسی: process due auto booking batches
-- کاربرد: پیداکردن و اجرای دسته‌های رزرو خودکاری که زمان پردازششان رسیده است.
CREATE OR REPLACE FUNCTION public.process_due_auto_booking_batches()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_stay_id INTEGER;
    v_processed_count INTEGER := 0;
BEGIN
    FOR v_stay_id IN
        SELECT stay_id
        FROM public.auto_booking_batches
        WHERE process_at <= NOW()
        ORDER BY process_at
    LOOP
        PERFORM public.process_auto_booking_batch(v_stay_id);

        v_processed_count := v_processed_count + 1;
    END LOOP;

    RETURN v_processed_count;
END;
$function$

-- [51/63] protect_profile_permissions()
-- عنوان فارسی: protect profile permissions
-- کاربرد: تریگر حفاظتی پروفایل؛ از تغییر مستقیم نقش و وضعیت فعال‌بودن حساب از سمت کلاینت جلوگیری می‌کند.
CREATE OR REPLACE FUNCTION public.protect_profile_permissions()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN
  -- Block direct authenticated-client changes, but allow trusted SECURITY DEFINER
  -- functions (owned by postgres) to perform authorized role/status updates.
  IF current_user = 'authenticated' THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'You cannot change your role';
    END IF;

    IF NEW.is_active IS DISTINCT FROM OLD.is_active THEN
      RAISE EXCEPTION 'You cannot change your account status';
    END IF;
  END IF;

  RETURN NEW;
END;
$function$

-- [52/63] refresh_stay_review_stats(p_stay_id integer)
-- عنوان فارسی: refresh stay review stats
-- کاربرد: به‌روزرسانی میانگین امتیاز و تعداد نظرات اقامتگاه بر اساس نظرات قابل‌نمایش.
CREATE OR REPLACE FUNCTION public.refresh_stay_review_stats(p_stay_id integer)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
  update public.stays s
  set
    rating = coalesce((
      select round(avg(r.rating)::numeric, 2)
      from public.reviews r
      where r.stay_id = p_stay_id
        and r.is_visible is true
    ), 0),
    reviews_count = (
      select count(*)::integer
      from public.reviews r
      where r.stay_id = p_stay_id
        and r.is_visible is true
    )
  where s.id = p_stay_id;
$function$

-- [53/63] reject_booking(p_booking_id bigint, p_reason text)
-- عنوان فارسی: reject booking
-- کاربرد: رد درخواست رزرو توسط نقش مجاز و ثبت دلیل رد، با کنترل مالکیت/وضعیت و دسترسی.
CREATE OR REPLACE FUNCTION public.reject_booking(p_booking_id bigint, p_reason text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_booking public.bookings%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('admin', 'owner')
      AND is_active = TRUE
  ) THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  IF p_reason IS NULL OR LENGTH(TRIM(p_reason)) = 0 THEN
    RAISE EXCEPTION 'Rejection reason is required';
  END IF;

  SELECT *
  INTO v_booking
  FROM public.bookings
  WHERE id = p_booking_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Booking not found';
  END IF;

  IF v_booking.status <> 'pending_approval' THEN
    RAISE EXCEPTION 'Only pending approval bookings can be rejected';
  END IF;

  UPDATE public.bookings
  SET
    status = 'cancelled_by_host',
    cancelled_at = NOW(),
    cancellation_reason = TRIM(p_reason),
    updated_at = NOW()
  WHERE id = p_booking_id;

  RETURN jsonb_build_object(
    'success', TRUE,
    'booking_id', p_booking_id,
    'status', 'cancelled_by_host'
  );
END;
$function$

-- [54/63] reject_read_only_viewer_mutation()
-- عنوان فارسی: reject read only viewer mutation
-- کاربرد: تریگر امنیتی؛ هر عملیات تغییردهنده حساب دمو را مسدود می‌کند.
CREATE OR REPLACE FUNCTION public.reject_read_only_viewer_mutation()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
 IF public.is_read_only_viewer() THEN
  RAISE EXCEPTION 'شما مجاز به انجام این عملیات نیستید.' USING ERRCODE='42501';
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 RETURN NEW;
END;
$function$

-- [55/63] select_optimal_bookings(p_stay_id integer)
-- عنوان فارسی: select optimal bookings
-- کاربرد: انتخاب مجموعه مناسب درخواست‌های رزرو برای پردازش خودکار، با درنظرگرفتن بازه‌ها و معیارهای اولویت.
CREATE OR REPLACE FUNCTION public.select_optimal_bookings(p_stay_id integer)
 RETURNS bigint[]
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_enabled BOOLEAN;

    v_ids BIGINT[];
    v_starts DATE[];
    v_ends DATE[];
    v_amounts BIGINT[];
    v_created TIMESTAMPTZ[];

    v_dp_revenue NUMERIC[];
    v_dp_nights INTEGER[];
    v_dp_ids JSONB[];

    v_n INTEGER;
    v_i INTEGER;
    v_j INTEGER;
    v_prev INTEGER;

    v_include_revenue NUMERIC;
    v_include_nights INTEGER;
    v_include_ids JSONB;

    v_exclude_revenue NUMERIC;
    v_exclude_nights INTEGER;
    v_exclude_ids JSONB;

    v_include_dates TIMESTAMPTZ[];
    v_exclude_dates TIMESTAMPTZ[];

    v_include_order BIGINT[];
    v_exclude_order BIGINT[];

BEGIN
    IF p_stay_id IS NULL THEN
        RAISE EXCEPTION 'Stay ID is required';
    END IF;

    SELECT auto_booking_enabled
    INTO v_enabled
    FROM public.settings
    WHERE id = 1;

    IF NOT COALESCE(v_enabled, FALSE) THEN
        RETURN ARRAY[]::BIGINT[];
    END IF;

    -- دریافت درخواست‌های قابل انتخاب
    SELECT
        array_agg(b.id ORDER BY b.check_out, b.check_in, b.created_at, b.id),
        array_agg(b.check_in ORDER BY b.check_out, b.check_in, b.created_at, b.id),
        array_agg(b.check_out ORDER BY b.check_out, b.check_in, b.created_at, b.id),
        array_agg(b.total_amount ORDER BY b.check_out, b.check_in, b.created_at, b.id),
        array_agg(b.created_at ORDER BY b.check_out, b.check_in, b.created_at, b.id)
    INTO
        v_ids,
        v_starts,
        v_ends,
        v_amounts,
        v_created
    FROM public.bookings b
    WHERE b.stay_id = p_stay_id
      AND b.status = 'pending_approval'
      AND NOT EXISTS (
          SELECT 1
          FROM public.bookings occupied
          WHERE occupied.stay_id = p_stay_id
            AND occupied.id <> b.id
            AND occupied.check_in < b.check_out
            AND occupied.check_out > b.check_in
            AND (
                occupied.status IN ('paid', 'checked_in')
            )
      );

    IF v_ids IS NULL THEN
        RETURN ARRAY[]::BIGINT[];
    END IF;

    v_n := array_length(v_ids, 1);

    -- مقداردهی جدول برنامه‌ریزی پویا
    v_dp_revenue := array_fill(0::NUMERIC, ARRAY[v_n + 1], ARRAY[0]);
    v_dp_nights := array_fill(0::INTEGER, ARRAY[v_n + 1], ARRAY[0]);
    v_dp_ids := array_fill('[]'::JSONB, ARRAY[v_n + 1], ARRAY[0]);

    FOR v_i IN 1..v_n LOOP

        -- پیدا کردن آخرین درخواست غیرمتداخل قبلی
        SELECT COALESCE(MAX(j), 0)
        INTO v_prev
        FROM generate_series(1, v_i - 1) AS j
        WHERE v_ends[j] <= v_starts[v_i];

        -- حالت انتخاب درخواست فعلی
        v_include_revenue :=
            v_dp_revenue[v_prev] + v_amounts[v_i];

        v_include_nights :=
            v_dp_nights[v_prev] +
            (v_ends[v_i] - v_starts[v_i]);

        v_include_ids :=
            v_dp_ids[v_prev] || jsonb_build_array(v_ids[v_i]);

        -- حالت عدم انتخاب درخواست فعلی
        v_exclude_revenue := v_dp_revenue[v_i - 1];
        v_exclude_nights := v_dp_nights[v_i - 1];
        v_exclude_ids := v_dp_ids[v_i - 1];

        -- مقایسه درآمد و تعداد شب‌ها
        IF v_include_revenue > v_exclude_revenue
           OR (
               v_include_revenue = v_exclude_revenue
               AND v_include_nights < v_exclude_nights
           )
        THEN
            v_dp_revenue[v_i] := v_include_revenue;
            v_dp_nights[v_i] := v_include_nights;
            v_dp_ids[v_i] := v_include_ids;

        ELSIF v_include_revenue < v_exclude_revenue
           OR (
               v_include_revenue = v_exclude_revenue
               AND v_include_nights > v_exclude_nights
           )
        THEN
            v_dp_revenue[v_i] := v_exclude_revenue;
            v_dp_nights[v_i] := v_exclude_nights;
            v_dp_ids[v_i] := v_exclude_ids;

        ELSE
            -- در تساوی، درخواست‌های قدیمی‌تر اولویت دارند
            SELECT
                array_agg(b.created_at ORDER BY b.created_at, b.id),
                array_agg(b.id ORDER BY b.created_at, b.id)
            INTO v_include_dates, v_include_order
            FROM public.bookings b
            WHERE b.id IN (
                SELECT value::BIGINT
                FROM jsonb_array_elements_text(v_include_ids)
            );

            SELECT
                array_agg(b.created_at ORDER BY b.created_at, b.id),
                array_agg(b.id ORDER BY b.created_at, b.id)
            INTO v_exclude_dates, v_exclude_order
            FROM public.bookings b
            WHERE b.id IN (
                SELECT value::BIGINT
                FROM jsonb_array_elements_text(v_exclude_ids)
            );

            IF v_include_dates < v_exclude_dates
               OR (
                   v_include_dates = v_exclude_dates
                   AND v_include_order < v_exclude_order
               )
            THEN
                v_dp_revenue[v_i] := v_include_revenue;
                v_dp_nights[v_i] := v_include_nights;
                v_dp_ids[v_i] := v_include_ids;
            ELSE
                v_dp_revenue[v_i] := v_exclude_revenue;
                v_dp_nights[v_i] := v_exclude_nights;
                v_dp_ids[v_i] := v_exclude_ids;
            END IF;
        END IF;
    END LOOP;

    SELECT COALESCE(
        array_agg(value::BIGINT),
        ARRAY[]::BIGINT[]
    )
    INTO v_ids
    FROM jsonb_array_elements_text(v_dp_ids[v_n]);

    RETURN v_ids;
END;
$function$

-- [56/63] set_articles_updated_at()
-- عنوان فارسی: set articles updated at
-- کاربرد: تریگر مقالات؛ هنگام ویرایش مقاله، زمان updated_at را به زمان فعلی تغییر می‌دهد.
CREATE OR REPLACE FUNCTION public.set_articles_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  new.updated_at = now();
  return new;
end;
$function$

-- [57/63] set_auto_booking_enabled(p_enabled boolean)
-- عنوان فارسی: set auto booking enabled
-- کاربرد: فعال یا غیرفعال‌کردن قابلیت رزرو خودکار با بررسی هویت، نقش و وضعیت فعال کاربر.
CREATE OR REPLACE FUNCTION public.set_auto_booking_enabled(p_enabled boolean)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_role TEXT;
    v_is_active BOOLEAN;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    SELECT p.role, p.is_active
    INTO v_role, v_is_active
    FROM public.profiles p
    WHERE p.id = auth.uid();

    IF NOT FOUND
       OR v_is_active IS DISTINCT FROM TRUE
       OR v_role NOT IN ('admin', 'owner', 'developer') THEN
        RAISE EXCEPTION 'Permission denied';
    END IF;

    UPDATE public.settings
    SET auto_booking_enabled = p_enabled
    WHERE id = 1;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Settings row not found';
    END IF;

    RETURN p_enabled;
END;
$function$

-- [58/63] submit_support_ticket(p_full_name text, p_email text, p_subject text, p_message text)
-- عنوان فارسی: submit support ticket
-- کاربرد: ثبت تیکت جدید پشتیبانی با اعتبارسنجی نام، ایمیل، موضوع و متن پیام؛ برای کاربر واردشده یا مهمان طبق منطق تابع.
CREATE OR REPLACE FUNCTION public.submit_support_ticket(p_full_name text, p_email text, p_subject text, p_message text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_ticket public.support_tickets%rowtype;
  v_user_id uuid := (select auth.uid());
begin
  if char_length(btrim(coalesce(p_full_name,''))) not between 2 and 120 then
    raise exception 'نام و نام خانوادگی باید بین ۲ تا ۱۲۰ کاراکتر باشد.';
  end if;
  if char_length(btrim(coalesce(p_email,''))) not between 5 and 254
     or btrim(p_email) !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' then
    raise exception 'آدرس ایمیل معتبر نیست.';
  end if;
  if char_length(btrim(coalesce(p_subject,''))) not between 3 and 180 then
    raise exception 'موضوع باید بین ۳ تا ۱۸۰ کاراکتر باشد.';
  end if;
  if char_length(btrim(coalesce(p_message,''))) not between 10 and 5000 then
    raise exception 'متن پیام باید بین ۱۰ تا ۵۰۰۰ کاراکتر باشد.';
  end if;

  insert into public.support_tickets(user_id, full_name, email, subject, source)
  values (v_user_id, btrim(p_full_name), lower(btrim(p_email)), btrim(p_subject), 'contact_form')
  returning * into v_ticket;

  insert into public.support_ticket_messages(ticket_id, sender_id, sender_type, message)
  values (v_ticket.id, v_user_id, 'customer', btrim(p_message));

  return jsonb_build_object('id', v_ticket.id, 'ticket_number', v_ticket.ticket_number);
end;
$function$

-- [59/63] update_admin_task(p_task_id bigint, p_title text, p_assigned_to uuid, p_priority text, p_description text, p_due_at timestamp with time zone, p_status text)
-- عنوان فارسی: update admin task
-- کاربرد: ویرایش مشخصات وظیفه مدیریتی شامل عنوان، مسئول، اولویت، توضیحات، سررسید و وضعیت.
CREATE OR REPLACE FUNCTION public.update_admin_task(p_task_id bigint, p_title text, p_assigned_to uuid, p_priority text, p_description text DEFAULT NULL::text, p_due_at timestamp with time zone DEFAULT NULL::timestamp with time zone, p_status text DEFAULT 'todo'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  updated_task public.tasks;
begin
  if not public.is_task_manager() then
    raise exception 'Only owner or admin can edit tasks';
  end if;

  if p_title is null or char_length(btrim(p_title)) not between 1 and 180 then
    raise exception 'Task title must be between 1 and 180 characters';
  end if;

  if p_priority not in ('low', 'medium', 'high', 'urgent')
     or p_status not in ('todo', 'in_progress', 'done', 'cancelled') then
    raise exception 'Invalid task priority or status';
  end if;

  if not public.is_active_task_staff(p_assigned_to) then
    raise exception 'Assignee must be an active team member';
  end if;

  update public.tasks
  set
    title = btrim(p_title),
    description = nullif(btrim(p_description), ''),
    assigned_to = p_assigned_to,
    priority = p_priority,
    due_at = p_due_at,
    status = p_status,
    completed_at = case when p_status = 'done' then coalesce(completed_at, now()) else null end,
    updated_at = now()
  where id = p_task_id
  returning * into updated_task;

  if not found then
    raise exception 'Task not found';
  end if;

  return to_jsonb(updated_task);
end;
$function$

-- [60/63] update_admin_task_status(p_task_id bigint, p_status text)
-- عنوان فارسی: update admin task status
-- کاربرد: تغییر وضعیت یک وظیفه به یکی از وضعیت‌های مجاز و کنترل دسترسی عضو فعال تیم.
CREATE OR REPLACE FUNCTION public.update_admin_task_status(p_task_id bigint, p_status text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  updated_task public.tasks;
  current_user_id uuid := (select auth.uid());
begin
  if not public.is_active_task_staff() then
    raise exception 'You are not allowed to update tasks';
  end if;
  if p_status not in ('todo', 'in_progress', 'done', 'cancelled') then
    raise exception 'Invalid task status';
  end if;

  update public.tasks t
  set status = p_status,
      completed_at = case when p_status = 'done' then now() else null end,
      updated_at = now()
  where t.id = p_task_id
    and (
      public.is_task_manager()
      or (t.assigned_to = current_user_id and p_status in ('todo', 'in_progress', 'done'))
    )
  returning t.* into updated_task;

  if not found then
    raise exception 'Task not found or you are not allowed to update it';
  end if;
  return to_jsonb(updated_task);
end;
$function$

-- [61/63] update_city(p_city_id integer, p_name text, p_slug text, p_image_url text, p_is_northern boolean)
-- عنوان فارسی: update city
-- کاربرد: ویرایش اطلاعات شهر شامل نام، شناسه متنی، تصویر و دسته‌بندی شمالی‌بودن، با دسترسی مدیر/مالک.
CREATE OR REPLACE FUNCTION public.update_city(p_city_id integer, p_name text, p_slug text, p_image_url text DEFAULT NULL::text, p_is_northern boolean DEFAULT false)
 RETURNS cities
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE v_city public.cities%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role IN ('admin','owner') AND p.is_active IS TRUE
  ) THEN
    RAISE EXCEPTION 'Only authenticated active admin or owner users can manage cities'
      USING ERRCODE='42501';
  END IF;
  IF p_city_id IS NULL OR p_name IS NULL OR btrim(p_name)='' OR p_slug IS NULL OR btrim(p_slug)='' THEN
    RAISE EXCEPTION 'City ID, name and slug are required' USING ERRCODE='22023';
  END IF;
  UPDATE public.cities
  SET name=btrim(p_name), slug=btrim(p_slug),
      image_url=NULLIF(btrim(p_image_url),''), is_northern=COALESCE(p_is_northern,false)
  WHERE id=p_city_id
  RETURNING * INTO v_city;
  IF NOT FOUND THEN RAISE EXCEPTION 'City not found' USING ERRCODE='P0002'; END IF;
  RETURN v_city;
EXCEPTION WHEN unique_violation THEN
  RAISE EXCEPTION 'A city with this slug already exists' USING ERRCODE='23505';
END;
$function$

-- [62/63] update_settings(p_settings jsonb)
-- عنوان فارسی: update settings
-- کاربرد: به‌روزرسانی تنظیمات سامانه با کنترل نقش و اعتبارسنجی کلیدها و مقادیر مجاز.
CREATE OR REPLACE FUNCTION public.update_settings(p_settings jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_role TEXT;
  v_is_active BOOLEAN;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT p.role, p.is_active
  INTO v_role, v_is_active
  FROM public.profiles p
  WHERE p.id = auth.uid();

  IF NOT FOUND
    OR v_is_active IS DISTINCT FROM TRUE
    OR v_role NOT IN ('admin', 'owner', 'developer')
  THEN
    RAISE EXCEPTION 'Permission denied';
  END IF;

  IF p_settings IS NULL
    OR jsonb_typeof(p_settings) <> 'object'
    OR p_settings = '{}'::JSONB
  THEN
    RAISE EXCEPTION 'Invalid settings payload';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM jsonb_object_keys(p_settings) AS k(key)
    WHERE k.key NOT IN (
      'weekend_markup_percent',
      'holiday_markup_percent',
      'platform_commission_percent',
      'extraGuest_markup_percent',
      'min_nights_limit',
      'default_check_in',
      'default_check_out',
      'support_phone'
    )
  ) THEN
    RAISE EXCEPTION 'Invalid settings field';
  END IF;

  IF (p_settings ? 'weekend_markup_percent'
      AND (
        jsonb_typeof(p_settings->'weekend_markup_percent') <> 'number'
        OR (p_settings->>'weekend_markup_percent')::NUMERIC NOT BETWEEN 0 AND 500
      ))
  OR (p_settings ? 'holiday_markup_percent'
      AND (
        jsonb_typeof(p_settings->'holiday_markup_percent') <> 'number'
        OR (p_settings->>'holiday_markup_percent')::NUMERIC NOT BETWEEN 0 AND 500
      ))
  OR (p_settings ? 'platform_commission_percent'
      AND (
        jsonb_typeof(p_settings->'platform_commission_percent') <> 'number'
        OR (p_settings->>'platform_commission_percent')::NUMERIC NOT BETWEEN 0 AND 100
      ))
  THEN
    RAISE EXCEPTION 'Invalid percentage value';
  END IF;

  IF p_settings ? 'extraGuest_markup_percent'
    AND (
      jsonb_typeof(p_settings->'extraGuest_markup_percent') <> 'number'
      OR (p_settings->>'extraGuest_markup_percent')::NUMERIC < 0
      OR (p_settings->>'extraGuest_markup_percent')::NUMERIC <>
         TRUNC((p_settings->>'extraGuest_markup_percent')::NUMERIC)
    )
  THEN
    RAISE EXCEPTION 'Invalid extra guest price';
  END IF;

  IF p_settings ? 'min_nights_limit'
    AND (
      jsonb_typeof(p_settings->'min_nights_limit') <> 'number'
      OR (p_settings->>'min_nights_limit')::NUMERIC NOT BETWEEN 1 AND 30
      OR (p_settings->>'min_nights_limit')::NUMERIC <>
         TRUNC((p_settings->>'min_nights_limit')::NUMERIC)
    )
  THEN
    RAISE EXCEPTION 'Invalid minimum nights';
  END IF;

  IF p_settings ? 'default_check_in'
    AND (
      jsonb_typeof(p_settings->'default_check_in') <> 'string'
      OR (p_settings->>'default_check_in') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
    )
  THEN
    RAISE EXCEPTION 'Invalid check-in time';
  END IF;

  IF p_settings ? 'default_check_out'
    AND (
      jsonb_typeof(p_settings->'default_check_out') <> 'string'
      OR (p_settings->>'default_check_out') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
    )
  THEN
    RAISE EXCEPTION 'Invalid check-out time';
  END IF;

  IF p_settings ? 'support_phone'
    AND (
      jsonb_typeof(p_settings->'support_phone') <> 'string'
      OR LENGTH(p_settings->>'support_phone') > 30
    )
  THEN
    RAISE EXCEPTION 'Invalid support phone';
  END IF;

  UPDATE public.settings
  SET
    weekend_markup_percent = COALESCE(
      (p_settings->>'weekend_markup_percent')::NUMERIC,
      weekend_markup_percent
    ),
    holiday_markup_percent = COALESCE(
      (p_settings->>'holiday_markup_percent')::NUMERIC,
      holiday_markup_percent
    ),
    platform_commission_percent = COALESCE(
      (p_settings->>'platform_commission_percent')::NUMERIC,
      platform_commission_percent
    ),
    "extraGuest_markup_percent" = COALESCE(
      (p_settings->>'extraGuest_markup_percent')::NUMERIC,
      "extraGuest_markup_percent"
    ),
    min_nights_limit = COALESCE(
      (p_settings->>'min_nights_limit')::INTEGER,
      min_nights_limit
    ),
    default_check_in = COALESCE(
      p_settings->>'default_check_in',
      default_check_in
    ),
    default_check_out = COALESCE(
      p_settings->>'default_check_out',
      default_check_out
    ),
    support_phone = COALESCE(
      p_settings->>'support_phone',
      support_phone
    )
  WHERE id = 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Settings row not found';
  END IF;

  RETURN TRUE;
END;
$function$

-- [63/63] update_updated_at()
-- عنوان فارسی: update updated at
-- کاربرد: تریگر عمومی؛ هنگام ویرایش رکورد، مقدار updated_at را با زمان فعلی جایگزین می‌کند.
CREATE OR REPLACE FUNCTION public.update_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$function$
