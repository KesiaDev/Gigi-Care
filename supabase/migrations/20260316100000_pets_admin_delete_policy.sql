-- ==========================================
-- Allow admins to delete pets (fallback for legacy/orphaned pets)
-- Pets created before multi-tenant may have petsitter_id mismatch.
-- Admins (user_roles) can delete any pet.
-- ==========================================

CREATE POLICY "Admins can delete pets"
  ON public.pets FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));
