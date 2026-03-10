-- Fixa acesso à agenda para tutores (ex: kesiawnandi@gmail.com)
-- RPC que retorna pets do tutor com case-insensitive, bypassando possíveis conflitos de RLS

-- RPC: retorna pets do tutor logado com dados do petsitter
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
BEGIN
  v_email := public.get_current_user_email();
  IF v_email IS NULL OR v_email = '' THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  RETURN QUERY
  SELECT
    p.id AS pet_id,
    ps.id AS petsitter_id,
    COALESCE(ps.name, 'Pet Sitter')::TEXT AS petsitter_name,
    ps.slug::TEXT AS petsitter_slug
  FROM public.pets p
  JOIN public.petsitters ps ON ps.id = p.petsitter_id
  WHERE public.tutor_email_matches_current_user(p.tutor_email);
END;
$$;

-- Garante que get_petsitter_agenda_slots usa tutor_email_matches_current_user (consistente com RLS)
-- p_tutor_email mantido para compatibilidade mas a verificação usa get_current_user_email()
CREATE OR REPLACE FUNCTION public.get_petsitter_agenda_slots(
  p_petsitter_id UUID,
  p_from_date DATE,
  p_to_date DATE,
  p_tutor_email TEXT
)
RETURNS TABLE (
  slot_date DATE,
  slot_time TEXT,
  pet_name TEXT,
  tutor_email_out TEXT,
  booking_id UUID
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verifica com email do usuário autenticado (não confia no parâmetro)
  IF NOT EXISTS (
    SELECT 1 FROM public.pets
    WHERE petsitter_id = p_petsitter_id
    AND public.tutor_email_matches_current_user(tutor_email)
  ) THEN
    RAISE EXCEPTION 'No pets registered with this petsitter';
  END IF;

  RETURN QUERY
  SELECT
    b.date::DATE,
    to_char(b.time, 'HH24:MI')::TEXT,
    CASE WHEN public.tutor_email_matches_current_user(p.tutor_email) THEN p.name ELSE NULL END,
    p.tutor_email,
    b.id
  FROM public.bookings b
  JOIN public.pets p ON p.id = b.pet_id
  WHERE b.petsitter_id = p_petsitter_id
  AND b.status IN ('pending', 'confirmed')
  AND b.date >= p_from_date
  AND b.date <= p_to_date;
END;
$$;

-- Grant execute para authenticated
GRANT EXECUTE ON FUNCTION public.get_tutor_pets_with_petsitter() TO authenticated;
