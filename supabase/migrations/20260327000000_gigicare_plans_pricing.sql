-- ==========================================
-- GIGICARE – Atualização de planos e preços (BRL)
-- Silver R$5,90 | Gold R$29,90 | Black R$59,90
-- ==========================================

-- 1) Add optional columns for feature flags (if not exists)
ALTER TABLE public.plans ADD COLUMN IF NOT EXISTS ai_reports BOOLEAN DEFAULT false;
ALTER TABLE public.plans ADD COLUMN IF NOT EXISTS analytics BOOLEAN DEFAULT false;
ALTER TABLE public.plans ADD COLUMN IF NOT EXISTS featured_marketplace BOOLEAN DEFAULT false;

-- 2) Add price as alias/sync if needed (keep monthly_price as source of truth)
-- The plans table uses monthly_price; we ensure it stores BRL values

-- 3) UPDATE plans with new pricing and features
UPDATE public.plans SET
  monthly_price = 5.90,
  pets_limit = 5,
  features = '["visit_tracking", "visit_photos", "chat_tutor", "manual_reports"]'::jsonb,
  ai_reports = false,
  analytics = false,
  featured_marketplace = false
WHERE name = 'Silver';

UPDATE public.plans SET
  monthly_price = 29.90,
  pets_limit = NULL,
  features = '["visit_tracking", "visit_photos", "chat_tutor", "manual_reports", "walk_map", "pet_story", "certificate", "unlimited_photos", "push_notifications", "advanced_dashboard"]'::jsonb,
  ai_reports = false,
  analytics = false,
  featured_marketplace = false
WHERE name = 'Gold';

UPDATE public.plans SET
  monthly_price = 59.90,
  pets_limit = NULL,
  features = '["visit_tracking", "visit_photos", "chat_tutor", "manual_reports", "walk_map", "pet_story", "certificate", "unlimited_photos", "push_notifications", "advanced_dashboard", "ai_reports", "analytics", "featured_marketplace"]'::jsonb,
  ai_reports = true,
  analytics = true,
  featured_marketplace = true
WHERE name = 'Black';
