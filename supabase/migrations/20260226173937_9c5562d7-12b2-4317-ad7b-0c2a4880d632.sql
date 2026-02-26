
-- ==========================================
-- ROLES
-- ==========================================
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE POLICY "Admins can view all roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can view own role"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- ==========================================
-- PROFILES
-- ==========================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are viewable by owner"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==========================================
-- PETS
-- ==========================================
CREATE TABLE public.pets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  species TEXT NOT NULL DEFAULT 'Cachorro',
  breed TEXT DEFAULT '',
  age INTEGER DEFAULT 0,
  weight NUMERIC(6,2) DEFAULT 0,
  photo_url TEXT DEFAULT '',
  tutor_name TEXT DEFAULT '',
  tutor_phone TEXT DEFAULT '',
  tutor_email TEXT DEFAULT '',
  address TEXT DEFAULT '',
  vet_name TEXT DEFAULT '',
  allergies TEXT DEFAULT '',
  medical_conditions TEXT DEFAULT '',
  feeding_routine TEXT DEFAULT '',
  medications TEXT DEFAULT '',
  behavior_notes TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'estável',
  tags TEXT[] DEFAULT '{}',
  urgent_alert TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;

-- Admins can do everything with pets
CREATE POLICY "Admins can select pets"
  ON public.pets FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert pets"
  ON public.pets FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update pets"
  ON public.pets FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete pets"
  ON public.pets FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Public can view individual pets (for public card)
CREATE POLICY "Anyone can view pet by id"
  ON public.pets FOR SELECT
  TO anon
  USING (true);

-- ==========================================
-- VISITS
-- ==========================================
CREATE TABLE public.visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_id UUID REFERENCES public.pets(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  duration INTEGER DEFAULT 60,
  food_status TEXT DEFAULT 'Normal',
  water_status TEXT DEFAULT 'Normal',
  evacuation_status TEXT DEFAULT 'Normal',
  medication_given BOOLEAN DEFAULT false,
  behavior_status TEXT DEFAULT 'Tranquilo',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.visits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage visits"
  ON public.visits FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can view visits"
  ON public.visits FOR SELECT
  TO anon
  USING (true);

-- ==========================================
-- DOCUMENTS
-- ==========================================
CREATE TABLE public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_id UUID REFERENCES public.pets(id) ON DELETE CASCADE NOT NULL,
  file_url TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'outro',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage documents"
  ON public.documents FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- ==========================================
-- WEIGHT HISTORY
-- ==========================================
CREATE TABLE public.weight_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_id UUID REFERENCES public.pets(id) ON DELETE CASCADE NOT NULL,
  weight NUMERIC(6,2) NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.weight_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage weight history"
  ON public.weight_history FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- ==========================================
-- UPDATED_AT TRIGGER
-- ==========================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_pets_updated_at
  BEFORE UPDATE ON public.pets
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ==========================================
-- STORAGE BUCKETS
-- ==========================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('pet-photos', 'pet-photos', true);

INSERT INTO storage.buckets (id, name, public)
VALUES ('pet-documents', 'pet-documents', false);

-- Pet photos are public
CREATE POLICY "Pet photos are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'pet-photos');

CREATE POLICY "Admins can upload pet photos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'pet-photos' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update pet photos"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'pet-photos' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete pet photos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'pet-photos' AND public.has_role(auth.uid(), 'admin'));

-- Pet documents are admin-only
CREATE POLICY "Admins can view pet documents"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'pet-documents' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can upload pet documents"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'pet-documents' AND public.has_role(auth.uid(), 'admin'));
