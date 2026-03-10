-- ==========================================
-- GIGICARE – VISIT PREMIUM FEATURES
-- visit_sessions (GPS check-in/out), visit_events (timeline), visit_reports
-- ==========================================

-- 1) VISIT_SESSIONS – GPS check-in/checkout
CREATE TABLE public.visit_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE NOT NULL,
  visit_id UUID REFERENCES public.visits(id) ON DELETE CASCADE NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  start_lat NUMERIC(10, 7),
  start_lng NUMERIC(10, 7),
  end_lat NUMERIC(10, 7),
  end_lng NUMERIC(10, 7),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_visit_sessions_visit ON public.visit_sessions(visit_id);
CREATE INDEX idx_visit_sessions_petsitter ON public.visit_sessions(petsitter_id);

ALTER TABLE public.visit_sessions ENABLE ROW LEVEL SECURITY;

-- 2) VISIT_EVENTS – Timeline (checkin, photo, feeding, walk, note, checkout)
CREATE TABLE public.visit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE NOT NULL,
  visit_id UUID REFERENCES public.visits(id) ON DELETE CASCADE NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('checkin', 'photo', 'feeding', 'walk', 'note', 'checkout')),
  description TEXT,
  photo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_visit_events_visit ON public.visit_events(visit_id);
CREATE INDEX idx_visit_events_petsitter ON public.visit_events(petsitter_id);
CREATE INDEX idx_visit_events_created ON public.visit_events(visit_id, created_at);

ALTER TABLE public.visit_events ENABLE ROW LEVEL SECURITY;

-- 3) VISIT_REPORTS – Relatório final da visita
CREATE TABLE public.visit_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visit_id UUID REFERENCES public.visits(id) ON DELETE CASCADE NOT NULL UNIQUE,
  petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE NOT NULL,
  feeding_status TEXT,
  behavior TEXT,
  walk_done BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_visit_reports_visit ON public.visit_reports(visit_id);
CREATE INDEX idx_visit_reports_petsitter ON public.visit_reports(petsitter_id);

ALTER TABLE public.visit_reports ENABLE ROW LEVEL SECURITY;

-- 4) TRIGGERS – Auto-fill petsitter_id
CREATE OR REPLACE FUNCTION public.set_visit_sessions_petsitter_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.petsitter_id IS NULL AND NEW.visit_id IS NOT NULL THEN
    SELECT petsitter_id INTO NEW.petsitter_id FROM public.visits WHERE id = NEW.visit_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS trg_visit_sessions_petsitter_id ON public.visit_sessions;
CREATE TRIGGER trg_visit_sessions_petsitter_id
  BEFORE INSERT ON public.visit_sessions
  FOR EACH ROW EXECUTE FUNCTION public.set_visit_sessions_petsitter_id();

CREATE OR REPLACE FUNCTION public.set_visit_events_petsitter_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.petsitter_id IS NULL AND NEW.visit_id IS NOT NULL THEN
    SELECT petsitter_id INTO NEW.petsitter_id FROM public.visits WHERE id = NEW.visit_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS trg_visit_events_petsitter_id ON public.visit_events;
CREATE TRIGGER trg_visit_events_petsitter_id
  BEFORE INSERT ON public.visit_events
  FOR EACH ROW EXECUTE FUNCTION public.set_visit_events_petsitter_id();

CREATE OR REPLACE FUNCTION public.set_visit_reports_petsitter_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.petsitter_id IS NULL AND NEW.visit_id IS NOT NULL THEN
    SELECT petsitter_id INTO NEW.petsitter_id FROM public.visits WHERE id = NEW.visit_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS trg_visit_reports_petsitter_id ON public.visit_reports;
CREATE TRIGGER trg_visit_reports_petsitter_id
  BEFORE INSERT ON public.visit_reports
  FOR EACH ROW EXECUTE FUNCTION public.set_visit_reports_petsitter_id();

-- 5) RLS POLICIES
CREATE POLICY "Petsitter can manage own visit_sessions"
  ON public.visit_sessions FOR ALL TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id())
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

CREATE POLICY "Tutors can view visit_sessions for own pets"
  ON public.visit_sessions FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM visits v
    JOIN pets p ON p.id = v.pet_id
    WHERE v.id = visit_sessions.visit_id
    AND p.tutor_email = public.get_current_user_email()
  ));

CREATE POLICY "Petsitter can manage own visit_events"
  ON public.visit_events FOR ALL TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id())
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

CREATE POLICY "Tutors can view visit_events for own pets"
  ON public.visit_events FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM visits v
    JOIN pets p ON p.id = v.pet_id
    WHERE v.id = visit_events.visit_id
    AND p.tutor_email = public.get_current_user_email()
  ));

CREATE POLICY "Petsitter can manage own visit_reports"
  ON public.visit_reports FOR ALL TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id())
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

CREATE POLICY "Tutors can view visit_reports for own pets"
  ON public.visit_reports FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM visits v
    JOIN pets p ON p.id = v.pet_id
    WHERE v.id = visit_reports.visit_id
    AND p.tutor_email = public.get_current_user_email()
  ));
