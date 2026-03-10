-- ==========================================
-- GIGICARE – WALK TRACKS (Mapa da caminhada)
-- Rastreamento GPS do passeio durante a visita
-- ==========================================

-- 1) WALK_TRACKS – Pontos do trajeto
CREATE TABLE public.walk_tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE NOT NULL,
  visit_id UUID REFERENCES public.visits(id) ON DELETE CASCADE NOT NULL,
  latitude NUMERIC(10, 7) NOT NULL,
  longitude NUMERIC(10, 7) NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_walk_tracks_visit ON public.walk_tracks(visit_id);
CREATE INDEX idx_walk_tracks_petsitter ON public.walk_tracks(petsitter_id);
CREATE INDEX idx_walk_tracks_timestamp ON public.walk_tracks(visit_id, timestamp);

ALTER TABLE public.walk_tracks ENABLE ROW LEVEL SECURITY;

-- 2) TRIGGER – Auto-fill petsitter_id
CREATE OR REPLACE FUNCTION public.set_walk_tracks_petsitter_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.petsitter_id IS NULL AND NEW.visit_id IS NOT NULL THEN
    SELECT petsitter_id INTO NEW.petsitter_id FROM public.visits WHERE id = NEW.visit_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS trg_walk_tracks_petsitter_id ON public.walk_tracks;
CREATE TRIGGER trg_walk_tracks_petsitter_id
  BEFORE INSERT ON public.walk_tracks
  FOR EACH ROW EXECUTE FUNCTION public.set_walk_tracks_petsitter_id();

-- 3) RLS
CREATE POLICY "Petsitter can manage own walk_tracks"
  ON public.walk_tracks FOR ALL TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id())
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

CREATE POLICY "Tutors can view walk_tracks for own pets"
  ON public.walk_tracks FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM visits v
    JOIN pets p ON p.id = v.pet_id
    WHERE v.id = walk_tracks.visit_id
    AND p.tutor_email = public.get_current_user_email()
  ));

-- 4) ALTER visit_events – add walk_start, walk_end
ALTER TABLE public.visit_events DROP CONSTRAINT IF EXISTS visit_events_event_type_check;
ALTER TABLE public.visit_events ADD CONSTRAINT visit_events_event_type_check
  CHECK (event_type IN ('checkin', 'photo', 'feeding', 'walk', 'note', 'checkout', 'walk_start', 'walk_end'));
