-- Tutor email: comparação case-insensitive para vincular pet ao tutor
-- Resolve "Nenhum animal vinculado" quando email tem diferença de capitalização

-- Função auxiliar para comparação case-insensitive
CREATE OR REPLACE FUNCTION public.tutor_email_matches_current_user(p_tutor_email TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT LOWER(TRIM(COALESCE(p_tutor_email, ''))) =
         LOWER(TRIM(COALESCE(public.get_current_user_email(), '')));
$$;

-- 1) PETS: tutor vê pets onde tutor_email bate (case-insensitive)
DROP POLICY IF EXISTS "Tutors can view own pets" ON public.pets;
CREATE POLICY "Tutors can view own pets"
  ON public.pets FOR SELECT TO authenticated
  USING (public.tutor_email_matches_current_user(tutor_email));

-- 2) NOTIFICATIONS
DROP POLICY IF EXISTS "Tutors can view own notifications" ON public.notifications;
CREATE POLICY "Tutors can view own notifications"
  ON public.notifications FOR SELECT TO authenticated
  USING (public.tutor_email_matches_current_user(tutor_email));

DROP POLICY IF EXISTS "Tutors can update own notifications" ON public.notifications;
CREATE POLICY "Tutors can update own notifications"
  ON public.notifications FOR UPDATE TO authenticated
  USING (public.tutor_email_matches_current_user(tutor_email));

-- 3) MESSAGES (via pets.tutor_email)
DROP POLICY IF EXISTS "Tutors can view pet messages" ON public.messages;
CREATE POLICY "Tutors can view pet messages"
  ON public.messages FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.pets
    WHERE pets.id = messages.pet_id
    AND public.tutor_email_matches_current_user(pets.tutor_email)
  ));

DROP POLICY IF EXISTS "Tutors can insert messages" ON public.messages;
CREATE POLICY "Tutors can insert messages"
  ON public.messages FOR INSERT TO authenticated
  WITH CHECK (
    sender_type = 'tutor'
    AND EXISTS (
      SELECT 1 FROM public.pets
      WHERE pets.id = messages.pet_id
      AND public.tutor_email_matches_current_user(pets.tutor_email)
    )
  );

-- 4) VISIT_RATINGS
DROP POLICY IF EXISTS "Tutors can view own ratings" ON public.visit_ratings;
CREATE POLICY "Tutors can view own ratings"
  ON public.visit_ratings FOR SELECT TO authenticated
  USING (public.tutor_email_matches_current_user(tutor_email));

DROP POLICY IF EXISTS "Tutors can insert own ratings" ON public.visit_ratings;
CREATE POLICY "Tutors can insert own ratings"
  ON public.visit_ratings FOR INSERT TO authenticated
  WITH CHECK (public.tutor_email_matches_current_user(tutor_email));

DROP POLICY IF EXISTS "Tutors can update own ratings" ON public.visit_ratings;
CREATE POLICY "Tutors can update own ratings"
  ON public.visit_ratings FOR UPDATE TO authenticated
  USING (public.tutor_email_matches_current_user(tutor_email));

-- 5) REVIEWS
DROP POLICY IF EXISTS "Tutors can insert reviews" ON public.reviews;
CREATE POLICY "Tutors can insert reviews"
  ON public.reviews FOR INSERT TO authenticated
  WITH CHECK (public.tutor_email_matches_current_user(tutor_email));

-- 6) visit_sessions, visit_events, visit_reports (own pets)
DROP POLICY IF EXISTS "Tutors can view visit_sessions for own pets" ON public.visit_sessions;
CREATE POLICY "Tutors can view visit_sessions for own pets"
  ON public.visit_sessions FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.visits v
    JOIN public.pets p ON p.id = v.pet_id
    WHERE v.id = visit_sessions.visit_id
    AND public.tutor_email_matches_current_user(p.tutor_email)
  ));

DROP POLICY IF EXISTS "Tutors can view visit_events for own pets" ON public.visit_events;
CREATE POLICY "Tutors can view visit_events for own pets"
  ON public.visit_events FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.visits v
    JOIN public.pets p ON p.id = v.pet_id
    WHERE v.id = visit_events.visit_id
    AND public.tutor_email_matches_current_user(p.tutor_email)
  ));

DROP POLICY IF EXISTS "Tutors can view visit_reports for own pets" ON public.visit_reports;
CREATE POLICY "Tutors can view visit_reports for own pets"
  ON public.visit_reports FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.visits v
    JOIN public.pets p ON p.id = v.pet_id
    WHERE v.id = visit_reports.visit_id
    AND public.tutor_email_matches_current_user(p.tutor_email)
  ));

-- 7) pet_stories
DROP POLICY IF EXISTS "Tutors can view pet_stories for own pets" ON public.pet_stories;
CREATE POLICY "Tutors can view pet_stories for own pets"
  ON public.pet_stories FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.visits v
    JOIN public.pets p ON p.id = v.pet_id
    WHERE v.id = pet_stories.visit_id
    AND public.tutor_email_matches_current_user(p.tutor_email)
  ));

-- 8) walk_tracks
DROP POLICY IF EXISTS "Tutors can view walk_tracks for own pets" ON public.walk_tracks;
CREATE POLICY "Tutors can view walk_tracks for own pets"
  ON public.walk_tracks FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.visits v
    JOIN public.pets p ON p.id = v.pet_id
    WHERE v.id = walk_tracks.visit_id
    AND public.tutor_email_matches_current_user(p.tutor_email)
  ));

-- 9) pet_walk_certificates (via visit -> pet)
DROP POLICY IF EXISTS "Tutors can view pet_walk_certificates for own pets" ON public.pet_walk_certificates;
CREATE POLICY "Tutors can view pet_walk_certificates for own pets"
  ON public.pet_walk_certificates FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.visits v
    JOIN public.pets p ON p.id = v.pet_id
    WHERE v.id = pet_walk_certificates.visit_id
    AND public.tutor_email_matches_current_user(p.tutor_email)
  ));

-- 10) live_walk_positions
DROP POLICY IF EXISTS "Tutors can view live_walk_positions for own pets" ON public.live_walk_positions;
CREATE POLICY "Tutors can view live_walk_positions for own pets"
  ON public.live_walk_positions FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.visits v
    JOIN public.pets p ON p.id = v.pet_id
    WHERE v.id = live_walk_positions.visit_id
    AND public.tutor_email_matches_current_user(p.tutor_email)
  ));

-- 11) storage: Tutor can read own pet visit photos
DROP POLICY IF EXISTS "Tutor can read own pet visit photos" ON storage.objects;
CREATE POLICY "Tutor can read own pet visit photos"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'pet-photos'
    AND (storage.foldername(name))[1] = 'visit-photos'
    AND EXISTS (
      SELECT 1 FROM public.visits v
      JOIN public.pets p ON p.id = v.pet_id
      WHERE v.id = ((storage.foldername(name))[2])::uuid
      AND public.tutor_email_matches_current_user(p.tutor_email)
    )
  );

-- 12) RPC get_petsitter_busy_slots: verificação case-insensitive
CREATE OR REPLACE FUNCTION public.get_petsitter_busy_slots(
  p_petsitter_id UUID,
  p_from_date DATE,
  p_to_date DATE
)
RETURNS TABLE (slot_date DATE, slot_time TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email TEXT;
BEGIN
  v_email := public.get_current_user_email();
  IF v_email IS NULL OR v_email = '' THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.pets
    WHERE petsitter_id = p_petsitter_id
    AND public.tutor_email_matches_current_user(tutor_email)
  ) THEN
    RAISE EXCEPTION 'No pets registered with this petsitter';
  END IF;

  RETURN QUERY
  SELECT b.date::DATE, to_char(b.time, 'HH24:MI')::TEXT
  FROM public.bookings b
  WHERE b.petsitter_id = p_petsitter_id
  AND b.status IN ('pending', 'confirmed')
  AND b.date >= p_from_date
  AND b.date <= p_to_date;
END;
$$;

-- 7) RPC get_petsitter_agenda_slots: verificação case-insensitive
CREATE OR REPLACE FUNCTION public.get_petsitter_agenda_slots(
  p_petsitter_id UUID,
  p_from_date DATE,
  p_to_date DATE,
  p_tutor_email TEXT
)
RETURNS TABLE (
  slot_date DATE,
  slot_time TEXT,
  pet_name TEXT,
  tutor_email_out TEXT,
  booking_id UUID
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.pets
    WHERE petsitter_id = p_petsitter_id
    AND LOWER(TRIM(COALESCE(tutor_email, ''))) = LOWER(TRIM(COALESCE(p_tutor_email, '')))
  ) THEN
    RAISE EXCEPTION 'No pets registered with this petsitter';
  END IF;

  RETURN QUERY
  SELECT
    b.date::DATE,
    to_char(b.time, 'HH24:MI')::TEXT,
    CASE WHEN LOWER(TRIM(COALESCE(p.tutor_email, ''))) = LOWER(TRIM(COALESCE(p_tutor_email, ''))) THEN p.name ELSE NULL END,
    p.tutor_email,
    b.id
  FROM public.bookings b
  JOIN public.pets p ON p.id = b.pet_id
  WHERE b.petsitter_id = p_petsitter_id
  AND b.status IN ('pending', 'confirmed')
  AND b.date >= p_from_date
  AND b.date <= p_to_date;
END;
$$;
