-- ==========================================
-- GIGICARE – Flexible Payment System
-- direct vs platform payment, payouts, RLS
-- ==========================================

-- 1) UPDATE BOOKINGS – add payment columns
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS payment_type TEXT DEFAULT 'direct' CHECK (payment_type IN ('direct', 'platform')),
  ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid')),
  ADD COLUMN IF NOT EXISTS payment_method TEXT;

-- 2) PAYMENTS – ensure schema matches spec
-- Add columns if missing
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS tutor_id UUID REFERENCES public.tutors(id) ON DELETE SET NULL;
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE SET NULL;
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'BRL';
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS payment_type TEXT DEFAULT 'platform' CHECK (payment_type IN ('direct', 'platform'));
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ;

-- Drop old status constraint if exists, add new
ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS payments_status_check;
ALTER TABLE public.payments ADD CONSTRAINT payments_status_check
  CHECK (status IN ('pending', 'paid', 'refunded', 'failed'));

-- Rename 'completed' to 'paid' for existing rows
UPDATE public.payments SET status = 'paid' WHERE status = 'completed';

-- Backfill tutor_id, petsitter_id from booking
UPDATE public.payments p SET
  tutor_id = b.tutor_id,
  petsitter_id = b.petsitter_id
FROM public.bookings b
WHERE p.booking_id = b.id AND (p.tutor_id IS NULL OR p.petsitter_id IS NULL);

-- 3) PAYOUTS TABLE
CREATE TABLE IF NOT EXISTS public.payouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  petsitter_id UUID NOT NULL REFERENCES public.petsitters(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  amount NUMERIC(10, 2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'paid')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ
);

CREATE INDEX idx_payouts_petsitter ON public.payouts(petsitter_id);
CREATE INDEX idx_payouts_status ON public.payouts(status);

ALTER TABLE public.payouts ENABLE ROW LEVEL SECURITY;

-- 4) RLS – Payments: tutor sees own, petsitter sees own
DROP POLICY IF EXISTS "Petsitter can view own payments" ON public.payments;
CREATE POLICY "Petsitter can view own payments"
  ON public.payments FOR SELECT TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id());

CREATE POLICY "Tutor can view own payments"
  ON public.payments FOR SELECT TO authenticated
  USING (
    tutor_id IN (SELECT id FROM public.tutors WHERE email = public.get_current_user_email())
  );

-- Tutor/petsitter can insert for own bookings
DROP POLICY IF EXISTS "Petsitter can insert payments for own bookings" ON public.payments;
CREATE POLICY "Petsitter can insert payments for own bookings"
  ON public.payments FOR INSERT TO authenticated
  WITH CHECK (
    petsitter_id = public.get_my_petsitter_id()
    AND EXISTS (SELECT 1 FROM public.bookings b WHERE b.id = booking_id AND b.petsitter_id = public.get_my_petsitter_id())
  );

CREATE POLICY "Tutor can insert payments for own bookings"
  ON public.payments FOR INSERT TO authenticated
  WITH CHECK (
    tutor_id IN (SELECT id FROM public.tutors WHERE email = public.get_current_user_email())
    AND EXISTS (
      SELECT 1 FROM public.bookings b
      JOIN public.tutors t ON t.id = b.tutor_id
      WHERE b.id = booking_id AND t.email = public.get_current_user_email()
    )
  );

-- Service role / webhook can update payment status
CREATE POLICY "Petsitter can update own payments"
  ON public.payments FOR UPDATE TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id())
  WITH CHECK (petsitter_id = public.get_my_petsitter_id());

-- 5) RLS – Payouts: petsitter sees own
CREATE POLICY "Petsitter can view own payouts"
  ON public.payouts FOR SELECT TO authenticated
  USING (petsitter_id = public.get_my_petsitter_id());

-- Only system (service/supabase) can insert/update payouts – via trigger and Edge Functions
-- For now allow petsitter to view only

-- 6) TRIGGER: create payout when booking completed + platform payment
CREATE OR REPLACE FUNCTION public.create_payout_on_booking_completed()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_payment RECORD;
  v_amount NUMERIC;
BEGIN
  IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
    IF NEW.payment_type = 'platform' AND NEW.payment_status = 'paid' THEN
      SELECT amount INTO v_amount FROM public.payments
        WHERE booking_id = NEW.id AND status = 'paid'
        ORDER BY created_at DESC LIMIT 1;
      IF v_amount IS NOT NULL AND v_amount > 0 THEN
        INSERT INTO public.payouts (petsitter_id, booking_id, amount, status)
        VALUES (NEW.petsitter_id, NEW.id, v_amount, 'pending');
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_create_payout_on_booking_completed ON public.bookings;
CREATE TRIGGER trg_create_payout_on_booking_completed
  AFTER UPDATE OF status ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.create_payout_on_booking_completed();
