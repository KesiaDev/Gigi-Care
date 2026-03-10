-- ==========================================
-- GIGICARE – GLOBAL PET SITTER PLATFORM
-- Multi-tenant architecture
-- ==========================================

-- 1) PETSITTERS TABLE
CREATE TABLE public.petsitters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  city TEXT DEFAULT '',
  country TEXT DEFAULT 'BR',
  bio TEXT DEFAULT '',
  whatsapp TEXT DEFAULT '',
  instagram TEXT DEFAULT '',
  logo_url TEXT DEFAULT '',
  latitude NUMERIC(10, 7),
  longitude NUMERIC(10, 7),
  plan TEXT DEFAULT 'free',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX idx_petsitters_slug ON public.petsitters(slug);
CREATE INDEX idx_petsitters_owner ON public.petsitters(owner_id);
CREATE INDEX idx_petsitters_city_country ON public.petsitters(city, country);
CREATE INDEX idx_petsitters_lat_lng ON public.petsitters(latitude, longitude) WHERE latitude IS NOT NULL;

ALTER TABLE public.petsitters ENABLE ROW LEVEL SECURITY;

-- 2) TUTORS TABLE (for bookings)
CREATE TABLE public.tutors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE NOT NULL,
  email TEXT NOT NULL,
  name TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(petsitter_id, email)
);

CREATE INDEX idx_tutors_petsitter ON public.tutors(petsitter_id);

ALTER TABLE public.tutors ENABLE ROW LEVEL SECURITY;

-- 3) ADD petsitter_id TO EXISTING TABLES
ALTER TABLE public.pets ADD COLUMN IF NOT EXISTS petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE;
ALTER TABLE public.visits ADD COLUMN IF NOT EXISTS petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE;
ALTER TABLE public.documents ADD COLUMN IF NOT EXISTS petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE;
ALTER TABLE public.weight_history ADD COLUMN IF NOT EXISTS petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE;

ALTER TABLE public.visit_photos ADD COLUMN IF NOT EXISTS petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE;
ALTER TABLE public.vaccines ADD COLUMN IF NOT EXISTS petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE;
ALTER TABLE public.visit_ratings ADD COLUMN IF NOT EXISTS petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE;

-- 4) BOOKINGS TABLE
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE NOT NULL,
  tutor_id UUID REFERENCES public.tutors(id) ON DELETE CASCADE,
  pet_id UUID REFERENCES public.pets(id) ON DELETE SET NULL,
  date DATE NOT NULL,
  time TIME,
  service_type TEXT DEFAULT 'visita',
  price NUMERIC(10, 2) DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_bookings_petsitter ON public.bookings(petsitter_id);
CREATE INDEX idx_bookings_date ON public.bookings(date);
CREATE INDEX idx_bookings_status ON public.bookings(status);

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- 6) PAYMENTS TABLE (architecture for future integration)
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  amount NUMERIC(10, 2) NOT NULL,
  platform_fee NUMERIC(10, 2) DEFAULT 0,
  petsitter_amount NUMERIC(10, 2) DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  payment_method TEXT DEFAULT 'pix',
  external_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_payments_booking ON public.payments(booking_id);

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- 7) REVIEWS TABLE (public evaluations)
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  petsitter_id UUID REFERENCES public.petsitters(id) ON DELETE CASCADE NOT NULL,
  tutor_id UUID REFERENCES public.tutors(id) ON DELETE SET NULL,
  tutor_email TEXT,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_reviews_petsitter ON public.reviews(petsitter_id);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- 8) HELPER: get current user's petsitter_id (as owner)
CREATE OR REPLACE FUNCTION public.get_my_petsitter_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.petsitters WHERE owner_id = auth.uid() LIMIT 1
$$;

-- 9) MIGRATE EXISTING DATA: create default petsitter and assign
DO $$
DECLARE
  v_admin_id UUID;
  v_petsitter_id UUID;
  v_slug TEXT;
BEGIN
  -- Get first admin user
  SELECT user_id INTO v_admin_id FROM public.user_roles WHERE role = 'admin' LIMIT 1;
  
  IF v_admin_id IS NOT NULL THEN
    v_slug := 'gigi-care-' || substr(gen_random_uuid()::text, 1, 8);
    
    INSERT INTO public.petsitters (owner_id, name, email, slug, city, country, bio, whatsapp, instagram)
    SELECT 
      v_admin_id,
      'Gigi Care',
      COALESCE((SELECT email FROM auth.users WHERE id = v_admin_id), 'admin@gigicare.com'),
      v_slug,
      'Londrina',
      'BR',
      'Pet Sitter e Dog Walker com base veterinária.',
      '5543991779992',
      'https://www.instagram.com/gigistudy.vet/'
    RETURNING id INTO v_petsitter_id;
    
    UPDATE public.pets SET petsitter_id = v_petsitter_id WHERE petsitter_id IS NULL;
    UPDATE public.visits v SET petsitter_id = (SELECT petsitter_id FROM pets p WHERE p.id = v.pet_id) WHERE petsitter_id IS NULL;
    UPDATE public.documents d SET petsitter_id = (SELECT petsitter_id FROM pets p WHERE p.id = d.pet_id) WHERE petsitter_id IS NULL;
    UPDATE public.weight_history wh SET petsitter_id = (SELECT petsitter_id FROM pets p WHERE p.id = wh.pet_id) WHERE petsitter_id IS NULL;
    UPDATE public.notifications n SET petsitter_id = (SELECT petsitter_id FROM pets p WHERE p.id = n.pet_id) WHERE petsitter_id IS NULL;
    UPDATE public.visit_photos vp SET petsitter_id = (SELECT petsitter_id FROM pets p WHERE p.id = vp.pet_id) WHERE petsitter_id IS NULL;
    UPDATE public.messages m SET petsitter_id = (SELECT petsitter_id FROM pets p WHERE p.id = m.pet_id) WHERE petsitter_id IS NULL;
    UPDATE public.vaccines v SET petsitter_id = (SELECT petsitter_id FROM pets p WHERE p.id = v.pet_id) WHERE petsitter_id IS NULL;
    UPDATE public.visit_ratings vr SET petsitter_id = (SELECT petsitter_id FROM pets p WHERE p.id = vr.pet_id) WHERE petsitter_id IS NULL;
  END IF;
END $$;

-- 10) Make petsitter_id NOT NULL (after backfill)
ALTER TABLE public.pets ALTER COLUMN petsitter_id SET NOT NULL;
ALTER TABLE public.visits ALTER COLUMN petsitter_id SET NOT NULL;
ALTER TABLE public.documents ALTER COLUMN petsitter_id SET NOT NULL;
ALTER TABLE public.weight_history ALTER COLUMN petsitter_id SET NOT NULL;
ALTER TABLE public.notifications ALTER COLUMN petsitter_id SET NOT NULL;
ALTER TABLE public.visit_photos ALTER COLUMN petsitter_id SET NOT NULL;
ALTER TABLE public.messages ALTER COLUMN petsitter_id SET NOT NULL;
ALTER TABLE public.vaccines ALTER COLUMN petsitter_id SET NOT NULL;
ALTER TABLE public.visit_ratings ALTER COLUMN petsitter_id SET NOT NULL;

-- 11) RLS for petsitters (owners can manage own)
CREATE POLICY "Petsitters are viewable by owner"
  ON public.petsitters FOR SELECT TO authenticated
  USING (owner_id = auth.uid());

CREATE POLICY "Owners can update own petsitter"
  ON public.petsitters FOR UPDATE TO authenticated
  USING (owner_id = auth.uid());

CREATE POLICY "Authenticated can insert petsitter (onboarding)"
  ON public.petsitters FOR INSERT TO authenticated
  WITH CHECK (owner_id = auth.uid());

-- Public can view petsitters (for profile page)
CREATE POLICY "Anyone can view petsitters"
  ON public.petsitters FOR SELECT TO anon
  USING (true);
