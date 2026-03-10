-- ==========================================
-- GIGICARE – Relatório com IA
-- Campos ai_generated e ai_summary em visit_reports
-- ==========================================

ALTER TABLE public.visit_reports
  ADD COLUMN IF NOT EXISTS ai_generated BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS ai_summary TEXT;
