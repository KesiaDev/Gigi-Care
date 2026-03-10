-- Cria sitter_settings se não existir (para projetos que não rodaram a migration original)
CREATE TABLE IF NOT EXISTS public.sitter_settings (
  key TEXT PRIMARY KEY DEFAULT 'default',
  whatsapp TEXT,
  instagram_url TEXT,
  instagram_handle TEXT,
  full_name TEXT,
  brand_name TEXT,
  sitter_name TEXT,
  location TEXT,
  footer_subtitle TEXT,
  tagline TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.sitter_settings ENABLE ROW LEVEL SECURITY;

-- Remove políticas antigas se existirem
DROP POLICY IF EXISTS "Sitter settings are publicly readable" ON public.sitter_settings;
DROP POLICY IF EXISTS "Admins can manage sitter settings" ON public.sitter_settings;

-- Qualquer um pode ler (landing é pública)
CREATE POLICY "Sitter settings are publicly readable"
  ON public.sitter_settings FOR SELECT
  TO anon, authenticated
  USING (true);

-- Admin (user_roles) OU dono de petsitter pode inserir/atualizar
CREATE POLICY "Admins and petsitter owners can manage sitter settings"
  ON public.sitter_settings FOR ALL
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::app_role)
    OR public.get_my_petsitter_id() IS NOT NULL
  )
  WITH CHECK (
    public.has_role(auth.uid(), 'admin'::app_role)
    OR public.get_my_petsitter_id() IS NOT NULL
  );
