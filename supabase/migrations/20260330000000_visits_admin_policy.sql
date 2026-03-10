-- ==========================================
-- Visits RLS: permitir admin como fallback
-- O admin pode ter get_my_petsitter_id() = NULL em alguns cenários
-- (ex: JWT, múltiplos tenants). Esta policy garante que admins
-- consigam criar/atualizar visitas para o Status ao Vivo / mapa.
-- ==========================================

CREATE POLICY "Admins can manage visits"
  ON public.visits FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
