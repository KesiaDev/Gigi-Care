-- ==========================================
-- GigiCare admin no plano Black para teste
-- admin@gigipetsitter.com.br → Black
-- ==========================================

UPDATE public.petsitters
SET plan_id = (SELECT id FROM public.plans WHERE name = 'Black' LIMIT 1)
WHERE owner_id = (SELECT id FROM auth.users WHERE LOWER(email) = 'admin@gigipetsitter.com.br' LIMIT 1)
   OR LOWER(email) = 'admin@gigipetsitter.com.br';
