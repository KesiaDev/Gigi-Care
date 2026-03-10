-- Tabela para a petsitter cadastrar WhatsApp, Instagram e outros dados de contato
-- Editável pelo admin no painel; visível na landing (anon pode ler)
CREATE TABLE public.sitter_settings (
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

-- Qualquer um pode ler (landing é pública)
CREATE POLICY "Sitter settings are publicly readable"
  ON public.sitter_settings FOR SELECT
  TO anon, authenticated
  USING (true);

-- Apenas admin pode inserir/atualizar
CREATE POLICY "Admins can manage sitter settings"
  ON public.sitter_settings FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
