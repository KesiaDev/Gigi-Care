-- ==========================================
-- LIVE WALK POSITIONS – Rastreamento em tempo real (estilo Uber)
-- Posição atual da pet sitter durante o passeio
-- ==========================================

CREATE TABLE public.live_walk_positions (
  visit_id UUID PRIMARY KEY REFERENCES public.visits(id) ON DELETE CASCADE,
  petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE NOT NULL,
  latitude NUMERIC(10, 7) NOT NULL,
  longitude NUMERIC(10, 7) NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_live_walk_positions_updated ON public.live_walk_positions(updated_at);

ALTER TABLE public.live_walk_positions ENABLE ROW LEVEL SECURITY;

-- Petsitter pode inserir/atualizar/deletar própria posição
CREATE POLICY "Petsitter can manage own live_walk_positions"
  ON public.live_walk_positions FOR ALL TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id())
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

-- Tutor pode ver posição de visitas dos seus pets
CREATE POLICY "Tutors can view live_walk_positions for own pets"
  ON public.live_walk_positions FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM visits v
    JOIN pets p ON p.id = v.pet_id
    WHERE v.id = live_walk_positions.visit_id
    AND p.tutor_email = public.get_current_user_email()
  ));

-- Habilitar Realtime para o tutor acompanhar ao vivo
ALTER PUBLICATION supabase_realtime ADD TABLE public.live_walk_positions;
