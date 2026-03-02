
-- Notifications table for tutor portal
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_id uuid REFERENCES public.pets(id) ON DELETE CASCADE NOT NULL,
  tutor_email text NOT NULL,
  type text NOT NULL DEFAULT 'visit',
  title text NOT NULL,
  message text NOT NULL DEFAULT '',
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Tutors can see their own notifications
CREATE POLICY "Tutors can view own notifications"
  ON public.notifications FOR SELECT
  TO authenticated
  USING (tutor_email = (SELECT email FROM auth.users WHERE id = auth.uid()));

-- Tutors can mark as read
CREATE POLICY "Tutors can update own notifications"
  ON public.notifications FOR UPDATE
  TO authenticated
  USING (tutor_email = (SELECT email FROM auth.users WHERE id = auth.uid()));

-- Admins can manage all
CREATE POLICY "Admins can manage notifications"
  ON public.notifications FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Visit status tracking (a caminho, chegou, etc)
ALTER TABLE public.visits ADD COLUMN IF NOT EXISTS live_status text DEFAULT null;

-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
