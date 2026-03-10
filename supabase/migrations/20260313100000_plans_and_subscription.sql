-- ==========================================
-- GIGICARE – PLANS & SUBSCRIPTION
-- Silver, Gold, Black plans with commission
-- ==========================================

-- 1) PLANS TABLE
CREATE TABLE IF NOT EXISTS public.plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  monthly_price NUMERIC(10, 2) NOT NULL DEFAULT 0,
  commission_percentage NUMERIC(5, 2) NOT NULL DEFAULT 15,
  pets_limit INTEGER,  -- NULL = unlimited
  features JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_plans_name ON public.plans(name);

ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;

-- Plans are public read
CREATE POLICY "Plans are publicly readable"
  ON public.plans FOR SELECT TO anon
  USING (true);

CREATE POLICY "Plans are readable by authenticated"
  ON public.plans FOR SELECT TO authenticated
  USING (true);

-- 2) INSERT DEFAULT PLANS
INSERT INTO public.plans (name, monthly_price, commission_percentage, pets_limit, features) VALUES
  ('Silver', 0, 15, 3, '["basic_visits", "photos_chat"]'::jsonb),
  ('Gold', 19, 10, NULL, '["basic_visits", "photos_chat", "walk_map", "pet_story", "certificate"]'::jsonb),
  ('Black', 39, 5, NULL, '["basic_visits", "photos_chat", "walk_map", "pet_story", "certificate", "ai_report", "analytics", "marketplace_boost"]'::jsonb)
ON CONFLICT (name) DO NOTHING;

-- 3) ADD plan_id TO PETSITTERS
ALTER TABLE public.petsitters ADD COLUMN IF NOT EXISTS plan_id UUID REFERENCES public.plans(id) ON DELETE SET NULL;

CREATE INDEX idx_petsitters_plan ON public.petsitters(plan_id);

-- 4) SET DEFAULT PLAN FOR EXISTING PETSITTERS
DO $$
DECLARE
  v_silver_id UUID;
BEGIN
  SELECT id INTO v_silver_id FROM public.plans WHERE name = 'Silver' LIMIT 1;
  IF v_silver_id IS NOT NULL THEN
    UPDATE public.petsitters SET plan_id = v_silver_id WHERE plan_id IS NULL;
  END IF;
END $$;

-- 5) DEFAULT plan_id FOR NEW PETSITTERS (via trigger)
CREATE OR REPLACE FUNCTION public.set_default_plan_for_petsitter()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_silver_id UUID;
BEGIN
  IF NEW.plan_id IS NULL THEN
    SELECT id INTO v_silver_id FROM public.plans WHERE name = 'Silver' LIMIT 1;
    NEW.plan_id := v_silver_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_set_default_plan_petsitter ON public.petsitters;
CREATE TRIGGER trg_set_default_plan_petsitter
  BEFORE INSERT ON public.petsitters
  FOR EACH ROW
  EXECUTE FUNCTION public.set_default_plan_for_petsitter();
