-- FIX DEFINITIVO: Tutor kesiawnandi@gmail.com (e outros) acessam agenda
-- + Garantir colunas latitude/longitude em pets (evita erro ao salvar)

-- 0) Colunas de endereço em pets (se ainda não existirem)
ALTER TABLE public.pets
  ADD COLUMN IF NOT EXISTS latitude NUMERIC(10, 7),
  ADD COLUMN IF NOT EXISTS longitude NUMERIC(10, 7);

-- Nova RPC que usa email passado pelo frontend + verificação de segurança
-- Resolve problemas de get_current_user_email, encoding, ou schema cache

-- 1) RPC alternativa: recebe email do frontend, verifica que bate com auth, retorna petsitter
CREATE OR REPLACE FUNCTION public.get_tutor_petsitter_by_email(p_email TEXT)
RETURNS TABLE (
  petsitter_id UUID,
  petsitter_name TEXT,
  petsitter_slug TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_auth_email TEXT;
  v_normalized TEXT;
BEGIN
  IF p_email IS NULL OR TRIM(p_email) = '' THEN
    RAISE EXCEPTION 'Email é obrigatório';
  END IF;
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  v_auth_email := (SELECT email FROM auth.users WHERE id = auth.uid());
  IF v_auth_email IS NULL THEN
    RAISE EXCEPTION 'Email do usuário não encontrado';
  END IF;

  v_normalized := LOWER(TRIM(p_email));
  IF v_normalized != LOWER(TRIM(v_auth_email)) THEN
    RAISE EXCEPTION 'Email não confere com o usuário autenticado';
  END IF;

  RETURN QUERY
  SELECT
    ps.id AS petsitter_id,
    COALESCE(ps.name, 'Pet Sitter')::TEXT AS petsitter_name,
    ps.slug::TEXT AS petsitter_slug
  FROM public.pets p
  JOIN public.petsitters ps ON ps.id = p.petsitter_id
  WHERE LOWER(TRIM(COALESCE(p.tutor_email, ''))) = v_normalized
  LIMIT 1;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_tutor_petsitter_by_email(TEXT) TO authenticated;

-- 2) Garantir get_tutor_pets_with_petsitter também usa comparação explícita
CREATE OR REPLACE FUNCTION public.get_tutor_pets_with_petsitter()
RETURNS TABLE (
  pet_id UUID,
  petsitter_id UUID,
  petsitter_name TEXT,
  petsitter_slug TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email TEXT;
  v_normalized TEXT;
BEGIN
  v_email := (SELECT email FROM auth.users WHERE id = auth.uid());
  IF v_email IS NULL OR v_email = '' THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  v_normalized := LOWER(TRIM(v_email));

  RETURN QUERY
  SELECT
    p.id AS pet_id,
    ps.id AS petsitter_id,
    COALESCE(ps.name, 'Pet Sitter')::TEXT AS petsitter_name,
    ps.slug::TEXT AS petsitter_slug
  FROM public.pets p
  JOIN public.petsitters ps ON ps.id = p.petsitter_id
  WHERE LOWER(TRIM(COALESCE(p.tutor_email, ''))) = v_normalized;
END;
$$;
