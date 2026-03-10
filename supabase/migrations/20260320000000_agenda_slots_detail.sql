-- Retorna slots ocupados COM detalhes (pet, tutor) para a agenda do tutor
-- Quando é o agendamento do próprio tutor, mostramos o nome do pet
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
  -- Verifica se o tutor tem pets com este petsitter
  IF NOT EXISTS (
    SELECT 1 FROM public.pets
    WHERE petsitter_id = p_petsitter_id
    AND tutor_email = p_tutor_email
  ) THEN
    RAISE EXCEPTION 'No pets registered with this petsitter';
  END IF;

  RETURN QUERY
  SELECT
    b.date::DATE,
    to_char(b.time, 'HH24:MI')::TEXT,
    CASE WHEN p.tutor_email = p_tutor_email THEN p.name ELSE NULL END,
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
