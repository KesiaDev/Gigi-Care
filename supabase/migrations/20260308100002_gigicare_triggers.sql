-- ==========================================
-- GIGICARE – AUTO-FILL petsitter_id FROM RELATED PET
-- Triggers so frontend doesn't need to pass petsitter_id on every insert
-- ==========================================

-- Visits: get petsitter_id from pet
CREATE OR REPLACE FUNCTION public.set_visit_petsitter_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.petsitter_id IS NULL AND NEW.pet_id IS NOT NULL THEN
    SELECT petsitter_id INTO NEW.petsitter_id FROM public.pets WHERE id = NEW.pet_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS trg_visit_petsitter_id ON public.visits;
CREATE TRIGGER trg_visit_petsitter_id
  BEFORE INSERT ON public.visits
  FOR EACH ROW EXECUTE FUNCTION public.set_visit_petsitter_id();

-- Visit_photos: get from visit or pet
CREATE OR REPLACE FUNCTION public.set_visit_photos_petsitter_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.petsitter_id IS NULL THEN
    SELECT COALESCE(v.petsitter_id, p.petsitter_id) INTO NEW.petsitter_id
    FROM public.visits v
    JOIN public.pets p ON p.id = v.pet_id
    WHERE v.id = NEW.visit_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS trg_visit_photos_petsitter_id ON public.visit_photos;
CREATE TRIGGER trg_visit_photos_petsitter_id
  BEFORE INSERT ON public.visit_photos
  FOR EACH ROW EXECUTE FUNCTION public.set_visit_photos_petsitter_id();

-- Messages: get from pet
CREATE OR REPLACE FUNCTION public.set_messages_petsitter_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.petsitter_id IS NULL AND NEW.pet_id IS NOT NULL THEN
    SELECT petsitter_id INTO NEW.petsitter_id FROM public.pets WHERE id = NEW.pet_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS trg_messages_petsitter_id ON public.messages;
CREATE TRIGGER trg_messages_petsitter_id
  BEFORE INSERT ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.set_messages_petsitter_id();

-- Vaccines: get from pet
CREATE OR REPLACE FUNCTION public.set_vaccines_petsitter_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.petsitter_id IS NULL AND NEW.pet_id IS NOT NULL THEN
    SELECT petsitter_id INTO NEW.petsitter_id FROM public.pets WHERE id = NEW.pet_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS trg_vaccines_petsitter_id ON public.vaccines;
CREATE TRIGGER trg_vaccines_petsitter_id
  BEFORE INSERT ON public.vaccines
  FOR EACH ROW EXECUTE FUNCTION public.set_vaccines_petsitter_id();

-- Notifications: get from pet
CREATE OR REPLACE FUNCTION public.set_notifications_petsitter_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.petsitter_id IS NULL AND NEW.pet_id IS NOT NULL THEN
    SELECT petsitter_id INTO NEW.petsitter_id FROM public.pets WHERE id = NEW.pet_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS trg_notifications_petsitter_id ON public.notifications;
CREATE TRIGGER trg_notifications_petsitter_id
  BEFORE INSERT ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION public.set_notifications_petsitter_id();

-- Visit_ratings: get from visit
CREATE OR REPLACE FUNCTION public.set_visit_ratings_petsitter_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.petsitter_id IS NULL AND NEW.visit_id IS NOT NULL THEN
    SELECT petsitter_id INTO NEW.petsitter_id FROM public.visits WHERE id = NEW.visit_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS trg_visit_ratings_petsitter_id ON public.visit_ratings;
CREATE TRIGGER trg_visit_ratings_petsitter_id
  BEFORE INSERT ON public.visit_ratings
  FOR EACH ROW EXECUTE FUNCTION public.set_visit_ratings_petsitter_id();

-- Documents: get from pet
CREATE OR REPLACE FUNCTION public.set_documents_petsitter_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.petsitter_id IS NULL AND NEW.pet_id IS NOT NULL THEN
    SELECT petsitter_id INTO NEW.petsitter_id FROM public.pets WHERE id = NEW.pet_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS trg_documents_petsitter_id ON public.documents;
CREATE TRIGGER trg_documents_petsitter_id
  BEFORE INSERT ON public.documents
  FOR EACH ROW EXECUTE FUNCTION public.set_documents_petsitter_id();

-- Weight_history: get from pet
CREATE OR REPLACE FUNCTION public.set_weight_history_petsitter_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.petsitter_id IS NULL AND NEW.pet_id IS NOT NULL THEN
    SELECT petsitter_id INTO NEW.petsitter_id FROM public.pets WHERE id = NEW.pet_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS trg_weight_history_petsitter_id ON public.weight_history;
CREATE TRIGGER trg_weight_history_petsitter_id
  BEFORE INSERT ON public.weight_history
  FOR EACH ROW EXECUTE FUNCTION public.set_weight_history_petsitter_id();
