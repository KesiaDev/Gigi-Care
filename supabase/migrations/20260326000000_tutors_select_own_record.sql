-- Tutors precisam SELECT no próprio registro para confirmar agendamento
-- (handleSubmit em PetsitterBooking busca tutor_id antes de criar booking)
-- Resolve 403 em tutors?select=id

CREATE POLICY "Tutors can select own tutor record"
  ON public.tutors FOR SELECT TO authenticated
  USING (public.tutor_email_matches_current_user(email));
