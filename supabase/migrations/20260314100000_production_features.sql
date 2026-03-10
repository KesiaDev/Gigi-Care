-- ==========================================
-- GIGICARE – PRODUCTION FEATURES
-- platform_metrics, loyalty_cards, is_loyalty_visit, fcm_tokens
-- ==========================================

-- 1) PLATFORM_METRICS – Analytics
CREATE TABLE IF NOT EXISTS public.platform_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  new_petsitters INTEGER DEFAULT 0,
  new_tutors INTEGER DEFAULT 0,
  visits_completed INTEGER DEFAULT 0,
  bookings_created INTEGER DEFAULT 0,
  payments_volume NUMERIC(12, 2) DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(date)
);

CREATE INDEX idx_platform_metrics_date ON public.platform_metrics(date);
ALTER TABLE public.platform_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role can manage platform_metrics"
  ON public.platform_metrics FOR ALL TO service_role
  USING (true) WITH CHECK (true);

-- RPC for client to log metrics (runs as definer, bypasses RLS)
CREATE OR REPLACE FUNCTION public.increment_platform_metric(
  p_date DATE,
  p_field TEXT,
  p_delta NUMERIC DEFAULT 1
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row RECORD;
BEGIN
  INSERT INTO public.platform_metrics (date, new_petsitters, new_tutors, visits_completed, bookings_created, payments_volume)
  VALUES (p_date, 0, 0, 0, 0, 0)
  ON CONFLICT (date) DO NOTHING;

  IF p_field = 'visits_completed' THEN
    UPDATE public.platform_metrics SET visits_completed = COALESCE(visits_completed, 0) + p_delta WHERE date = p_date;
  ELSIF p_field = 'bookings_created' THEN
    UPDATE public.platform_metrics SET bookings_created = COALESCE(bookings_created, 0) + p_delta WHERE date = p_date;
  ELSIF p_field = 'new_petsitters' THEN
    UPDATE public.platform_metrics SET new_petsitters = COALESCE(new_petsitters, 0) + p_delta WHERE date = p_date;
  ELSIF p_field = 'new_tutors' THEN
    UPDATE public.platform_metrics SET new_tutors = COALESCE(new_tutors, 0) + p_delta WHERE date = p_date;
  ELSIF p_field = 'payments_volume' THEN
    UPDATE public.platform_metrics SET payments_volume = COALESCE(payments_volume, 0) + p_delta WHERE date = p_date;
  END IF;
END;
$$;

-- 2) LOYALTY_CARDS – Gold/Black plans only
CREATE TABLE IF NOT EXISTS public.loyalty_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE NOT NULL,
  month INTEGER NOT NULL CHECK (month >= 1 AND month <= 12),
  year INTEGER NOT NULL,
  visits_completed INTEGER DEFAULT 0,
  reward_available BOOLEAN DEFAULT false,
  reward_used BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(petsitter_id, month, year)
);

CREATE INDEX idx_loyalty_cards_petsitter ON public.loyalty_cards(petsitter_id);
ALTER TABLE public.loyalty_cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Petsitter can view own loyalty_cards"
  ON public.loyalty_cards FOR SELECT TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id());

CREATE POLICY "Petsitter can insert own loyalty_cards"
  ON public.loyalty_cards FOR INSERT TO authenticated
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

CREATE POLICY "Petsitter can update own loyalty_cards (reward_used)"
  ON public.loyalty_cards FOR UPDATE TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id())
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

-- 3) ADD is_loyalty_visit TO VISITS
ALTER TABLE public.visits ADD COLUMN IF NOT EXISTS is_loyalty_visit BOOLEAN DEFAULT false;

-- 4) FCM_TOKENS – Push notifications
CREATE TABLE IF NOT EXISTS public.fcm_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'tutor')),
  petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_fcm_tokens_email ON public.fcm_tokens(user_email);
CREATE INDEX idx_fcm_tokens_token ON public.fcm_tokens(token);
ALTER TABLE public.fcm_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own fcm_tokens"
  ON public.fcm_tokens FOR ALL TO authenticated
  USING (user_email = public.get_current_user_email())
  WITH CHECK (user_email = public.get_current_user_email());

-- 5) ADD slug TO PLANS for commission lookup
ALTER TABLE public.plans ADD COLUMN IF NOT EXISTS slug TEXT;
UPDATE public.plans SET slug = LOWER(name) WHERE slug IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_plans_slug ON public.plans(slug) WHERE slug IS NOT NULL;
