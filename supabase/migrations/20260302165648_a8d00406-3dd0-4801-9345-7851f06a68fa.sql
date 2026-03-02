
-- Drop the restrictive policy and recreate as permissive
DROP POLICY IF EXISTS "Anyone can view pet by id" ON public.pets;
CREATE POLICY "Anyone can view pet by id"
  ON public.pets FOR SELECT
  USING (true);
