
-- Add edited_at and deleted columns to messages table
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS edited_at timestamptz DEFAULT NULL;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS deleted boolean DEFAULT false;

-- Allow tutors to update their own messages (for edit/delete)
CREATE POLICY "Tutors can update own messages"
ON public.messages FOR UPDATE TO authenticated
USING (
  sender_email = get_current_user_email()
  AND sender_type = 'tutor'
);

-- Allow admins to also delete/update via existing ALL policy (already exists)
-- No additional policy needed for admin
