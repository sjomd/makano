-- Admin stay management permissions and transactional data functions.
-- This migration intentionally does not alter public.settings RLS.

CREATE OR REPLACE FUNCTION public.can_manage_stays()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles AS profile
    WHERE profile.id = (SELECT auth.uid())
      AND profile.role IN ('admin', 'owner')
      AND profile.is_active IS TRUE
  );
$$;

REVOKE ALL ON FUNCTION public.can_manage_stays() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_manage_stays() TO authenticated;

GRANT SELECT, INSERT, UPDATE ON public.stays TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.stays_id_seq TO authenticated;

GRANT SELECT, INSERT, DELETE ON public.property_amenity TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.property_rule TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.stay_images TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.stay_images_id_seq TO authenticated;

DROP POLICY IF EXISTS "Stay managers can insert stays" ON public.stays;
CREATE POLICY "Stay managers can insert stays"
ON public.stays
FOR INSERT
TO authenticated
WITH CHECK (public.can_manage_stays());

DROP POLICY IF EXISTS "Stay managers can update stays" ON public.stays;
CREATE POLICY "Stay managers can update stays"
ON public.stays
FOR UPDATE
TO authenticated
USING (public.can_manage_stays())
WITH CHECK (public.can_manage_stays());

DROP POLICY IF EXISTS "Stay managers can manage amenities" ON public.property_amenity;
CREATE POLICY "Stay managers can manage amenities"
ON public.property_amenity
FOR ALL
TO authenticated
USING (public.can_manage_stays())
WITH CHECK (public.can_manage_stays());

DROP POLICY IF EXISTS "Stay managers can manage rules" ON public.property_rule;
CREATE POLICY "Stay managers can manage rules"
ON public.property_rule
FOR ALL
TO authenticated
USING (public.can_manage_stays())
WITH CHECK (public.can_manage_stays());

DROP POLICY IF EXISTS "Stay managers can manage stay images" ON public.stay_images;
CREATE POLICY "Stay managers can manage stay images"
ON public.stay_images
FOR ALL
TO authenticated
USING (public.can_manage_stays())
WITH CHECK (public.can_manage_stays());

DROP POLICY IF EXISTS "Stay managers can upload stay images" ON storage.objects;
CREATE POLICY "Stay managers can upload stay images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'stays-images'
  AND (storage.foldername(name))[1] = 'stays'
  AND public.can_manage_stays()
);

DROP POLICY IF EXISTS "Stay managers can update stay images" ON storage.objects;
CREATE POLICY "Stay managers can update stay images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'stays-images'
  AND (storage.foldername(name))[1] = 'stays'
  AND public.can_manage_stays()
)
WITH CHECK (
  bucket_id = 'stays-images'
  AND (storage.foldername(name))[1] = 'stays'
  AND public.can_manage_stays()
);

DROP POLICY IF EXISTS "Stay managers can delete stay images" ON storage.objects;
CREATE POLICY "Stay managers can delete stay images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'stays-images'
  AND (storage.foldername(name))[1] = 'stays'
  AND public.can_manage_stays()
);

CREATE OR REPLACE FUNCTION public.admin_create_stay(
  p_stay jsonb,
  p_amenity_ids integer[] DEFAULT ARRAY[]::integer[],
  p_rule_ids integer[] DEFAULT ARRAY[]::integer[]
)
RETURNS integer
LANGUAGE plpgsql
SET search_path = ''
AS $$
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
$$;

CREATE OR REPLACE FUNCTION public.admin_update_stay(
  p_stay_id integer,
  p_stay jsonb,
  p_amenity_ids integer[] DEFAULT ARRAY[]::integer[],
  p_rule_ids integer[] DEFAULT ARRAY[]::integer[]
)
RETURNS integer
LANGUAGE plpgsql
SET search_path = ''
AS $$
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
$$;

REVOKE ALL ON FUNCTION public.admin_create_stay(jsonb, integer[], integer[]) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_update_stay(integer, jsonb, integer[], integer[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_create_stay(jsonb, integer[], integer[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_update_stay(integer, jsonb, integer[], integer[]) TO authenticated;
