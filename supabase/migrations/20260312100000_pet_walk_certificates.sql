-- ==========================================
-- GIGICARE – PET WALK CERTIFICATES
-- ==========================================

CREATE TABLE public.pet_walk_certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visit_id UUID REFERENCES public.visits(id) ON DELETE CASCADE NOT NULL UNIQUE,
  petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE NOT NULL,
  pet_name TEXT NOT NULL,
  walk_distance TEXT NOT NULL,
  walk_duration TEXT NOT NULL,
  certificate_image_url TEXT NOT NULL,
  share_token TEXT UNIQUE NOT NULL DEFAULT substr(md5(gen_random_uuid()::text || random()::text), 1, 32),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_pet_walk_certificates_visit ON public.pet_walk_certificates(visit_id);
CREATE INDEX idx_pet_walk_certificates_petsitter ON public.pet_walk_certificates(petsitter_id);
CREATE UNIQUE INDEX idx_pet_walk_certificates_share_token ON public.pet_walk_certificates(share_token);

ALTER TABLE public.pet_walk_certificates ENABLE ROW LEVEL SECURITY;

-- Trigger: auto-fill petsitter_id
CREATE OR REPLACE FUNCTION public.set_pet_walk_certificates_petsitter_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.petsitter_id IS NULL AND NEW.visit_id IS NOT NULL THEN
    SELECT petsitter_id INTO NEW.petsitter_id FROM public.visits WHERE id = NEW.visit_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS trg_pet_walk_certificates_petsitter_id ON public.pet_walk_certificates;
CREATE TRIGGER trg_pet_walk_certificates_petsitter_id
  BEFORE INSERT ON public.pet_walk_certificates
  FOR EACH ROW EXECUTE FUNCTION public.set_pet_walk_certificates_petsitter_id();

-- RLS: Petsitter can manage own certificates
CREATE POLICY "Petsitter can manage own pet_walk_certificates"
  ON public.pet_walk_certificates FOR ALL TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id())
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

-- RLS: Tutors can view certificates for own pets
CREATE POLICY "Tutors can view pet_walk_certificates for own pets"
  ON public.pet_walk_certificates FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM visits v
    JOIN pets p ON p.id = v.pet_id
    WHERE v.id = pet_walk_certificates.visit_id
    AND p.tutor_email = public.get_current_user_email()
  ));

-- RPC: Public read by share_token (bypasses RLS for sharing)
CREATE OR REPLACE FUNCTION public.get_certificate_by_share_token(token text)
RETURNS SETOF public.pet_walk_certificates
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM pet_walk_certificates WHERE share_token = token LIMIT 1;
$$;
