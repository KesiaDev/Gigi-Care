
-- Visit Photos
CREATE TABLE public.visit_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visit_id uuid REFERENCES public.visits(id) ON DELETE CASCADE NOT NULL,
  pet_id uuid REFERENCES public.pets(id) ON DELETE CASCADE NOT NULL,
  photo_url text NOT NULL,
  caption text DEFAULT '',
  created_at timestamptz DEFAULT now() NOT NULL
);
ALTER TABLE public.visit_photos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage visit photos" ON public.visit_photos FOR ALL USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Anyone can view visit photos" ON public.visit_photos FOR SELECT USING (true);

-- Messages (Chat)
CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_id uuid REFERENCES public.pets(id) ON DELETE CASCADE NOT NULL,
  sender_type text NOT NULL DEFAULT 'admin',
  sender_email text NOT NULL,
  content text NOT NULL,
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now() NOT NULL
);
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage messages" ON public.messages FOR ALL USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Tutors can view pet messages" ON public.messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.pets WHERE pets.id = messages.pet_id AND pets.tutor_email = (SELECT email FROM auth.users WHERE id = auth.uid())::text)
);
CREATE POLICY "Tutors can insert messages" ON public.messages FOR INSERT WITH CHECK (
  sender_type = 'tutor' AND
  EXISTS (SELECT 1 FROM public.pets WHERE pets.id = messages.pet_id AND pets.tutor_email = (SELECT email FROM auth.users WHERE id = auth.uid())::text)
);
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

-- Vaccines
CREATE TABLE public.vaccines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_id uuid REFERENCES public.pets(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  date_administered date NOT NULL DEFAULT CURRENT_DATE,
  expiration_date date,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now() NOT NULL
);
ALTER TABLE public.vaccines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage vaccines" ON public.vaccines FOR ALL USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Anyone can view vaccines" ON public.vaccines FOR SELECT USING (true);

-- Visit Ratings
CREATE TABLE public.visit_ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visit_id uuid REFERENCES public.visits(id) ON DELETE CASCADE NOT NULL,
  pet_id uuid REFERENCES public.pets(id) ON DELETE CASCADE NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  feedback text DEFAULT '',
  tutor_email text NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(visit_id)
);
ALTER TABLE public.visit_ratings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view ratings" ON public.visit_ratings FOR SELECT USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Tutors can manage own ratings" ON public.visit_ratings FOR ALL USING (
  tutor_email = (SELECT email FROM auth.users WHERE id = auth.uid())::text
);
