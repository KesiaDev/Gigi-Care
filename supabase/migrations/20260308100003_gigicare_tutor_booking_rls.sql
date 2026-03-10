-- ==========================================
-- GIGICARE – RLS para tutores criarem bookings
-- Tutors podem inserir em tutors (auto-cadastro) e em bookings
-- ==========================================

-- Tutors podem inserir a si mesmos na tabela tutors (ao agendar)
CREATE POLICY "Tutors can insert self for booking"
  ON public.tutors FOR INSERT TO authenticated
  WITH CHECK (email = public.get_current_user_email());

-- Tutors podem inserir bookings (para si mesmos, via tutor_id)
CREATE POLICY "Tutors can insert own bookings"
  ON public.bookings FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM tutors t
      WHERE t.id = bookings.tutor_id
      AND t.email = public.get_current_user_email()
    )
  );
