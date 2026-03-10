-- ==========================================
-- GIGICARE – STORAGE POLICIES
-- pet-photos, visit-photos, certificates buckets
-- ==========================================

-- Create buckets if not exist (idempotent via RPC or manual)
-- Buckets: pet-photos, visit-photos, certificates

-- Policy: Tutor can read only their pet photos
-- Path: petsitters/{petsitter_id}/pets/{pet_id}/* or visit-photos/petsitters/{petsitter_id}/visits/{visit_id}/*
-- Tutors access via pet -> tutor_email

-- Policy: Petsitter can upload only to their tenant folder
-- Path: petsitters/{petsitter_id}/...

-- Note: Storage policies use storage schema. Example structure:
-- visit-photos: petsitters/{petsitter_id}/visits/{visit_id}/{filename}
-- pet-photos: petsitters/{petsitter_id}/pets/{pet_id}/{filename}
-- certificates: certificates/{petsitter_id}/{visit_id}/{filename}

-- Drop existing if re-running
DROP POLICY IF EXISTS "Petsitter can upload to own visit-photos" ON storage.objects;
DROP POLICY IF EXISTS "Tutor can read own pet visit photos" ON storage.objects;
DROP POLICY IF EXISTS "Petsitter can upload to own pet-photos" ON storage.objects;
DROP POLICY IF EXISTS "Petsitter can upload certificates" ON storage.objects;
DROP POLICY IF EXISTS "Public can read certificates by token" ON storage.objects;

-- App uses pet-photos bucket for: pet photos, visit-photos/{visit_id}/, certificates/
-- Visit photos path: visit-photos/{visit_id}/{filename}
CREATE POLICY "Petsitter can upload visit photos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'pet-photos'
    AND (storage.foldername(name))[1] = 'visit-photos'
    AND EXISTS (
      SELECT 1 FROM public.visits v WHERE v.id = ((storage.foldername(name))[2])::uuid
      AND v.petsitter_id = public.get_my_petsitter_id()
    )
  );

CREATE POLICY "Petsitter can read own visit photos"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'pet-photos'
    AND (storage.foldername(name))[1] = 'visit-photos'
    AND EXISTS (
      SELECT 1 FROM public.visits v WHERE v.id = ((storage.foldername(name))[2])::uuid
      AND v.petsitter_id = public.get_my_petsitter_id()
    )
  );

-- Tutor reads visit photos: visit-photos/{visit_id}/file -> visit belongs to tutor's pet
CREATE POLICY "Tutor can read own pet visit photos"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'pet-photos'
    AND (storage.foldername(name))[1] = 'visit-photos'
    AND EXISTS (
      SELECT 1 FROM public.visits v
      JOIN public.pets p ON p.id = v.pet_id
      WHERE v.id = ((storage.foldername(name))[2])::uuid
      AND p.tutor_email = public.get_current_user_email()
    )
  );

-- Pet photos (root or pet_id folder)
CREATE POLICY "Petsitter can upload pet-photos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'pet-photos');

CREATE POLICY "Petsitter can read pet-photos"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'pet-photos');

-- Certificates path: certificates/{filename}
CREATE POLICY "Petsitter can upload certificates"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'pet-photos'
    AND (storage.foldername(name))[1] = 'certificates'
  );
