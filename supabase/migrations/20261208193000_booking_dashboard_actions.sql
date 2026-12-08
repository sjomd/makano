-- Booking lifecycle actions for guest and admin dashboards.
-- Users may cancel only before payment. Admins may cancel paid bookings until check-in.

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
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'ابتدا وارد حساب کاربری شوید.';
  END IF;

  SELECT b.stay_id
  INTO v_stay_id
  FROM public.bookings b
  WHERE b.id = p_booking_id
    AND b.user_id = v_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'رزرو پیدا نشد یا متعلق به شما نیست.';
  END IF;

  PERFORM pg_advisory_xact_lock(
    hashtextextended('approve_booking:' || v_stay_id::text, 0)
  );

  SELECT *
  INTO v_booking
  FROM public.bookings b
  WHERE b.id = p_booking_id
    AND b.user_id = v_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'رزرو پیدا نشد.';
  END IF;

  IF v_booking.status NOT IN ('pending_approval', 'pending_payment') THEN
    RAISE EXCEPTION 'این رزرو در وضعیت قابل لغو توسط مسافر نیست.';
  END IF;

  UPDATE public.bookings
  SET status = 'cancelled_by_guest',
      cancelled_at = v_now,
      cancellation_reason = 'درخواست توسط مسافر لغو شد.',
      updated_at = v_now
  WHERE id = p_booking_id;

  UPDATE public.payment_attempts
  SET status = 'cancelled',
      completed_at = v_now
  WHERE booking_id = p_booking_id
    AND user_id = v_user_id
    AND status = 'pending';

  IF EXISTS (
    SELECT 1
    FROM public.settings s
    WHERE s.id = 1
      AND s.auto_booking_enabled IS TRUE
  ) AND EXISTS (
    SELECT 1
    FROM public.bookings b
    WHERE b.stay_id = v_stay_id
      AND b.status = 'pending_approval'
  ) THEN
    INSERT INTO public.auto_booking_batches (stay_id, started_at, process_at)
    VALUES (v_stay_id, v_now, v_now)
    ON CONFLICT (stay_id)
    DO UPDATE SET process_at = LEAST(
      public.auto_booking_batches.process_at,
      EXCLUDED.process_at
    );
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'booking_id', p_booking_id,
    'status', 'cancelled_by_guest'
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_manage_booking(
  p_booking_id bigint,
  p_action text,
  p_reason text DEFAULT NULL
)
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
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = v_user_id
      AND p.role IN ('admin', 'owner')
      AND p.is_active IS TRUE
  ) THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  IF p_action IS NULL OR p_action NOT IN ('cancel', 'check_in', 'complete') THEN
    RAISE EXCEPTION 'عملیات نامعتبر است.';
  END IF;

  SELECT b.stay_id
  INTO v_stay_id
  FROM public.bookings b
  WHERE b.id = p_booking_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'رزرو پیدا نشد.';
  END IF;

  PERFORM pg_advisory_xact_lock(
    hashtextextended('approve_booking:' || v_stay_id::text, 0)
  );

  SELECT *
  INTO v_booking
  FROM public.bookings b
  WHERE b.id = p_booking_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'رزرو پیدا نشد.';
  END IF;

  IF p_action = 'cancel' THEN
    IF v_booking.status NOT IN ('pending_approval', 'pending_payment', 'paid') THEN
      RAISE EXCEPTION 'این رزرو در وضعیت قابل لغو توسط مدیر نیست.';
    END IF;

    v_reason := NULLIF(trim(coalesce(p_reason, '')), '');
    IF v_reason IS NULL THEN
      RAISE EXCEPTION 'برای لغو رزرو، ثبت دلیل الزامی است.';
    END IF;

    v_new_status := 'cancelled_by_host';

    UPDATE public.bookings
    SET status = v_new_status,
        cancelled_at = v_now,
        cancellation_reason = v_reason,
        updated_at = v_now
    WHERE id = p_booking_id;

    UPDATE public.payment_attempts
    SET status = 'cancelled',
        completed_at = v_now
    WHERE booking_id = p_booking_id
      AND status = 'pending';

    IF EXISTS (
      SELECT 1
      FROM public.settings s
      WHERE s.id = 1
        AND s.auto_booking_enabled IS TRUE
    ) AND EXISTS (
      SELECT 1
      FROM public.bookings b
      WHERE b.stay_id = v_stay_id
        AND b.status = 'pending_approval'
    ) THEN
      INSERT INTO public.auto_booking_batches (stay_id, started_at, process_at)
      VALUES (v_stay_id, v_now, v_now)
      ON CONFLICT (stay_id)
      DO UPDATE SET process_at = LEAST(
        public.auto_booking_batches.process_at,
        EXCLUDED.process_at
      );
    END IF;

  ELSIF p_action = 'check_in' THEN
    IF v_booking.status <> 'paid' THEN
      RAISE EXCEPTION 'فقط رزرو پرداخت‌شده قابل ثبت ورود است.';
    END IF;

    v_new_status := 'checked_in';
    UPDATE public.bookings
    SET status = v_new_status,
        updated_at = v_now
    WHERE id = p_booking_id;

  ELSE
    IF v_booking.status <> 'checked_in' THEN
      RAISE EXCEPTION 'فقط رزرو در حال اقامت قابل ثبت به‌عنوان تمام‌شده است.';
    END IF;

    v_new_status := 'completed';
    UPDATE public.bookings
    SET status = v_new_status,
        updated_at = v_now
    WHERE id = p_booking_id;
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'booking_id', p_booking_id,
    'status', v_new_status
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.cancel_booking_by_guest(bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.cancel_booking_by_guest(bigint) TO authenticated;

REVOKE ALL ON FUNCTION public.admin_manage_booking(bigint, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_manage_booking(bigint, text, text) TO authenticated;
