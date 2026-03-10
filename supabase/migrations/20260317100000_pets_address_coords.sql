-- ==========================================
-- Add latitude/longitude to pets for map features
-- Address from Maps picker enables: destination on walk map, navigation
-- ==========================================

ALTER TABLE public.pets
  ADD COLUMN IF NOT EXISTS latitude NUMERIC(10, 7),
  ADD COLUMN IF NOT EXISTS longitude NUMERIC(10, 7);
