-- Add booking_id to reviews to link review to specific completed booking
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_reviews_booking ON public.reviews(booking_id);
