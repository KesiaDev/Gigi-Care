-- RPC: retorna slots ocupados do petsitter para tutores verem disponibilidade
-- Tutores só podem consultar petsitters com quem têm pets cadastrados
CREATE OR REPLACE FUNCTION public.get_petsitter_busy_slots(
  p_petsitter_id UUID,
  p_from_date DATE,
  p_to_date DATE
)
RETURNS TABLE (slot_date DATE, slot_time TEXT)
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

  -- Verifica se o tutor tem pets com este petsitter
  IF NOT EXISTS (
    SELECT 1 FROM public.pets
    WHERE petsitter_id = p_petsitter_id
    AND tutor_email = v_email
  ) THEN
    RAISE EXCEPTION 'No pets registered with this petsitter';
  END IF;

  RETURN QUERY
  SELECT b.date::DATE, to_char(b.time, 'HH24:MI')::TEXT
  FROM public.bookings b
  WHERE b.petsitter_id = p_petsitter_id
  AND b.status IN ('pending', 'confirmed')
  AND b.date >= p_from_date
  AND b.date <= p_to_date;
END;
$$;
