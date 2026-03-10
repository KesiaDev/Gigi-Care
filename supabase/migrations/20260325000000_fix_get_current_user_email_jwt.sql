-- Usa auth.jwt() como fallback para get_current_user_email
-- Resolve casos onde auth.users não retorna ou há delay de sincronização

CREATE OR REPLACE FUNCTION public.get_current_user_email()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    NULLIF(TRIM((SELECT email FROM auth.users WHERE id = auth.uid())), ''),
    NULLIF(TRIM(COALESCE(auth.jwt() ->> 'email', '')), '')
  );
$$;
