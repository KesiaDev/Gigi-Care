-- Tutores podem ver petsitters dos quais têm pets vinculados
-- Resolve "Nenhum animal vinculado" na agenda do tutor (join petsitters falhava por RLS)
CREATE POLICY "Tutors can view petsitters of own pets"
  ON public.petsitters FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.pets
      WHERE pets.petsitter_id = petsitters.id
      AND public.tutor_email_matches_current_user(pets.tutor_email)
    )
  );
