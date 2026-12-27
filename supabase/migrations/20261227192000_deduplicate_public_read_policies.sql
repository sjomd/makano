-- Keep public reads while removing overlapping permissive SELECT policies.
-- Articles: anonymous visitors see published content; authenticated users can also
-- see drafts when they are authorized article managers.
DROP POLICY IF EXISTS "Article managers can read all articles" ON public.articles;
DROP POLICY IF EXISTS "Published articles are public" ON public.articles;

CREATE POLICY "Published articles are public"
ON public.articles
FOR SELECT
TO anon
USING (status = 'published');

CREATE POLICY "Authenticated users can read published articles and managers all articles"
ON public.articles
FOR SELECT
TO authenticated
USING (status = 'published' OR (SELECT public.is_article_manager()));

-- Public SELECT already grants managers read access. Split ALL policies so they
-- do not overlap the public SELECT policy.
DROP POLICY IF EXISTS "Stay managers can manage amenities" ON public.property_amenity;
CREATE POLICY "Stay managers can insert amenities" ON public.property_amenity
FOR INSERT TO authenticated WITH CHECK ((SELECT public.can_manage_stays()));
CREATE POLICY "Stay managers can update amenities" ON public.property_amenity
FOR UPDATE TO authenticated USING ((SELECT public.can_manage_stays()))
WITH CHECK ((SELECT public.can_manage_stays()));
CREATE POLICY "Stay managers can delete amenities" ON public.property_amenity
FOR DELETE TO authenticated USING ((SELECT public.can_manage_stays()));

DROP POLICY IF EXISTS "Stay managers can manage rules" ON public.property_rule;
CREATE POLICY "Stay managers can insert rules" ON public.property_rule
FOR INSERT TO authenticated WITH CHECK ((SELECT public.can_manage_stays()));
CREATE POLICY "Stay managers can update rules" ON public.property_rule
FOR UPDATE TO authenticated USING ((SELECT public.can_manage_stays()))
WITH CHECK ((SELECT public.can_manage_stays()));
CREATE POLICY "Stay managers can delete rules" ON public.property_rule
FOR DELETE TO authenticated USING ((SELECT public.can_manage_stays()));

DROP POLICY IF EXISTS "Stay managers can manage stay images" ON public.stay_images;
CREATE POLICY "Stay managers can insert stay images" ON public.stay_images
FOR INSERT TO authenticated WITH CHECK ((SELECT public.can_manage_stays()));
CREATE POLICY "Stay managers can update stay images" ON public.stay_images
FOR UPDATE TO authenticated USING ((SELECT public.can_manage_stays()))
WITH CHECK ((SELECT public.can_manage_stays()));
CREATE POLICY "Stay managers can delete stay images" ON public.stay_images
FOR DELETE TO authenticated USING ((SELECT public.can_manage_stays()));
