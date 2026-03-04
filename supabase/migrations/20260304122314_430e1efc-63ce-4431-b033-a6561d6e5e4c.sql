
-- 1) Create a security definer function to get current user email
CREATE OR REPLACE FUNCTION public.get_current_user_email()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT email FROM auth.users WHERE id = auth.uid()
$$;

-- 2) Fix NOTIFICATIONS policies (drop old ones that reference auth.users directly)
DROP POLICY IF EXISTS "Authenticated users can read their own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Authenticated users can update their own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Tutors can view own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Tutors can update own notifications" ON public.notifications;

CREATE POLICY "Tutors can view own notifications"
ON public.notifications FOR SELECT TO authenticated
USING (tutor_email = public.get_current_user_email());

CREATE POLICY "Tutors can update own notifications"
ON public.notifications FOR UPDATE TO authenticated
USING (tutor_email = public.get_current_user_email());

-- 3) Fix VISIT_RATINGS policies
DROP POLICY IF EXISTS "Authenticated users can read their own ratings" ON public.visit_ratings;
DROP POLICY IF EXISTS "Authenticated users can insert their own ratings" ON public.visit_ratings;
DROP POLICY IF EXISTS "Tutors can manage own ratings" ON public.visit_ratings;

CREATE POLICY "Tutors can view own ratings"
ON public.visit_ratings FOR SELECT TO authenticated
USING (tutor_email = public.get_current_user_email());

CREATE POLICY "Tutors can insert own ratings"
ON public.visit_ratings FOR INSERT TO authenticated
WITH CHECK (tutor_email = public.get_current_user_email());

CREATE POLICY "Tutors can update own ratings"
ON public.visit_ratings FOR UPDATE TO authenticated
USING (tutor_email = public.get_current_user_email());

-- 4) Fix MESSAGES policies (tutor access)
DROP POLICY IF EXISTS "Tutors can view pet messages" ON public.messages;
DROP POLICY IF EXISTS "Tutors can insert messages" ON public.messages;

CREATE POLICY "Tutors can view pet messages"
ON public.messages FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM pets
  WHERE pets.id = messages.pet_id
  AND pets.tutor_email = public.get_current_user_email()
));

CREATE POLICY "Tutors can insert messages"
ON public.messages FOR INSERT TO authenticated
WITH CHECK (
  sender_type = 'tutor'
  AND EXISTS (
    SELECT 1 FROM pets
    WHERE pets.id = messages.pet_id
    AND pets.tutor_email = public.get_current_user_email()
  )
);
