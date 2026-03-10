-- Petsitter can insert payments for own bookings (when confirming)
CREATE POLICY "Petsitter can insert payments for own bookings"
  ON public.payments FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM bookings b
    WHERE b.id = payments.booking_id
    AND b.petsitter_id = public.get_my_petsitter_id()
  ));
