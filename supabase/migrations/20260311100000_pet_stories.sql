-- ==========================================
-- GIGICARE – PET STORIES (resumo visual da visita)
-- ==========================================

CREATE TABLE public.pet_stories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visit_id UUID REFERENCES public.visits(id) ON DELETE CASCADE NOT NULL UNIQUE,
  petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE NOT NULL,
  share_token TEXT UNIQUE NOT NULL DEFAULT substr(md5(gen_random_uuid()::text || random()::text), 1, 32),
  story_data JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_pet_stories_visit ON public.pet_stories(visit_id);
CREATE INDEX idx_pet_stories_petsitter ON public.pet_stories(petsitter_id);
CREATE UNIQUE INDEX idx_pet_stories_share_token ON public.pet_stories(share_token);

ALTER TABLE public.pet_stories ENABLE ROW LEVEL SECURITY;

-- Trigger: auto-fill petsitter_id
CREATE OR REPLACE FUNCTION public.set_pet_stories_petsitter_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.petsitter_id IS NULL AND NEW.visit_id IS NOT NULL THEN
    SELECT petsitter_id INTO NEW.petsitter_id FROM public.visits WHERE id = NEW.visit_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS trg_pet_stories_petsitter_id ON public.pet_stories;
CREATE TRIGGER trg_pet_stories_petsitter_id
  BEFORE INSERT ON public.pet_stories
  FOR EACH ROW EXECUTE FUNCTION public.set_pet_stories_petsitter_id();

-- RLS: Petsitter can manage own pet_stories
CREATE POLICY "Petsitter can manage own pet_stories"
  ON public.pet_stories FOR ALL TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id())
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

-- RLS: Tutors can view pet_stories for own pets
CREATE POLICY "Tutors can view pet_stories for own pets"
  ON public.pet_stories FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM visits v
    JOIN pets p ON p.id = v.pet_id
    WHERE v.id = pet_stories.visit_id
    AND p.tutor_email = public.get_current_user_email()
  ));

-- RPC: Public read by share_token (bypasses RLS for sharing)
CREATE OR REPLACE FUNCTION public.get_pet_story_by_share_token(token text)
RETURNS SETOF public.pet_stories
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM pet_stories WHERE share_token = token LIMIT 1;
$$;
