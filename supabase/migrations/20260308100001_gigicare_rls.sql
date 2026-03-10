-- ==========================================
-- GIGICARE – RLS POLICIES FOR MULTI-TENANT
-- Replace has_role('admin') with get_my_petsitter_id()
-- ==========================================

-- PETS: petsitter owner manages their pets; tutors see own; public can view (for card)
DROP POLICY IF EXISTS "Admins can select pets" ON public.pets;
DROP POLICY IF EXISTS "Admins can insert pets" ON public.pets;
DROP POLICY IF EXISTS "Admins can update pets" ON public.pets;
DROP POLICY IF EXISTS "Admins can delete pets" ON public.pets;

CREATE POLICY "Petsitter can manage own pets"
  ON public.pets FOR ALL TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id())
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

CREATE POLICY "Tutors can view own pets"
  ON public.pets FOR SELECT TO authenticated
  USING (tutor_email = public.get_current_user_email());

-- VISITS: via pets
DROP POLICY IF EXISTS "Admins can manage visits" ON public.visits;
DROP POLICY IF EXISTS "Anyone can view visits" ON public.visits;

CREATE POLICY "Petsitter can manage own visits"
  ON public.visits FOR ALL TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id())
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

CREATE POLICY "Anyone can view visits"
  ON public.visits FOR SELECT TO anon, authenticated
  USING (true);

-- DOCUMENTS
DROP POLICY IF EXISTS "Admins can manage documents" ON public.documents;

CREATE POLICY "Petsitter can manage own documents"
  ON public.documents FOR ALL TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id())
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

-- WEIGHT_HISTORY
DROP POLICY IF EXISTS "Admins can manage weight history" ON public.weight_history;

CREATE POLICY "Petsitter can manage own weight history"
  ON public.weight_history FOR ALL TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id())
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

-- NOTIFICATIONS
DROP POLICY IF EXISTS "Admins can manage notifications" ON public.notifications;
DROP POLICY IF EXISTS "Tutors can view own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Tutors can update own notifications" ON public.notifications;

CREATE POLICY "Petsitter can manage own notifications"
  ON public.notifications FOR ALL TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id())
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

CREATE POLICY "Tutors can view own notifications"
  ON public.notifications FOR SELECT TO authenticated
  USING (tutor_email = public.get_current_user_email());

CREATE POLICY "Tutors can update own notifications"
  ON public.notifications FOR UPDATE TO authenticated
  USING (tutor_email = public.get_current_user_email());

-- VISIT_PHOTOS
DROP POLICY IF EXISTS "Admins can manage visit photos" ON public.visit_photos;
DROP POLICY IF EXISTS "Anyone can view visit photos" ON public.visit_photos;

CREATE POLICY "Petsitter can manage own visit photos"
  ON public.visit_photos FOR ALL TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id())
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

CREATE POLICY "Anyone can view visit photos"
  ON public.visit_photos FOR SELECT TO anon, authenticated
  USING (true);

-- MESSAGES
DROP POLICY IF EXISTS "Admins can manage messages" ON public.messages;
DROP POLICY IF EXISTS "Tutors can view pet messages" ON public.messages;
DROP POLICY IF EXISTS "Tutors can insert messages" ON public.messages;

CREATE POLICY "Petsitter can manage own messages"
  ON public.messages FOR ALL TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id())
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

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

-- VACCINES
DROP POLICY IF EXISTS "Admins can manage vaccines" ON public.vaccines;
DROP POLICY IF EXISTS "Anyone can view vaccines" ON public.vaccines;

CREATE POLICY "Petsitter can manage own vaccines"
  ON public.vaccines FOR ALL TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id())
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

CREATE POLICY "Anyone can view vaccines"
  ON public.vaccines FOR SELECT TO anon, authenticated
  USING (true);

-- VISIT_RATINGS
DROP POLICY IF EXISTS "Admins can view ratings" ON public.visit_ratings;
DROP POLICY IF EXISTS "Tutors can view own ratings" ON public.visit_ratings;
DROP POLICY IF EXISTS "Tutors can insert own ratings" ON public.visit_ratings;
DROP POLICY IF EXISTS "Tutors can update own ratings" ON public.visit_ratings;

CREATE POLICY "Petsitter can view own ratings"
  ON public.visit_ratings FOR SELECT TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id());

CREATE POLICY "Tutors can view own ratings"
  ON public.visit_ratings FOR SELECT TO authenticated
  USING (tutor_email = public.get_current_user_email());

CREATE POLICY "Tutors can insert own ratings"
  ON public.visit_ratings FOR INSERT TO authenticated
  WITH CHECK (tutor_email = public.get_current_user_email());

CREATE POLICY "Tutors can update own ratings"
  ON public.visit_ratings FOR UPDATE TO authenticated
  USING (tutor_email = public.get_current_user_email());

-- TUTORS
CREATE POLICY "Petsitter can manage own tutors"
  ON public.tutors FOR ALL TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id())
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

-- BOOKINGS
CREATE POLICY "Petsitter can manage own bookings"
  ON public.bookings FOR ALL TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id())
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

CREATE POLICY "Tutors can view own bookings"
  ON public.bookings FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM tutors t
    WHERE t.id = bookings.tutor_id
    AND t.email = public.get_current_user_email()
  ));

-- PAYMENTS
CREATE POLICY "Petsitter can view own payments"
  ON public.payments FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM bookings b
    WHERE b.id = payments.booking_id
    AND b.petsitter_id = public.get_my_petsitter_id()
  ));

-- REVIEWS: public read, tutors can insert
CREATE POLICY "Anyone can view reviews"
  ON public.reviews FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "Petsitter can view own reviews"
  ON public.reviews FOR ALL TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id());

CREATE POLICY "Tutors can insert reviews"
  ON public.reviews FOR INSERT TO authenticated
  WITH CHECK (tutor_email = public.get_current_user_email());
