
-- Add RLS policies for notifications table
CREATE POLICY "Authenticated users can read their own notifications"
ON public.notifications FOR SELECT TO authenticated
USING (tutor_email = (SELECT email FROM auth.users WHERE id = auth.uid()));

CREATE POLICY "Authenticated users can update their own notifications"
ON public.notifications FOR UPDATE TO authenticated
USING (tutor_email = (SELECT email FROM auth.users WHERE id = auth.uid()));

-- Add RLS policies for visit_ratings table  
CREATE POLICY "Authenticated users can read their own ratings"
ON public.visit_ratings FOR SELECT TO authenticated
USING (tutor_email = (SELECT email FROM auth.users WHERE id = auth.uid()));

CREATE POLICY "Authenticated users can insert their own ratings"
ON public.visit_ratings FOR INSERT TO authenticated
WITH CHECK (tutor_email = (SELECT email FROM auth.users WHERE id = auth.uid()));
