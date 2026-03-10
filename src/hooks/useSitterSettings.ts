import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import sitterConfig from "@/config/sitter";

export interface SitterSettings {
  whatsapp: string;
  instagramUrl: string;
  instagramHandle: string;
  fullName: string;
  brandName: string;
  sitterName: string;
  location: string;
  footerSubtitle: string | null;
}

const defaultSettings: SitterSettings = {
  whatsapp: sitterConfig.whatsapp,
  instagramUrl: sitterConfig.instagramUrl,
  instagramHandle: sitterConfig.instagramHandle,
  fullName: sitterConfig.fullName,
  brandName: sitterConfig.brandName,
  sitterName: sitterConfig.sitterName,
  location: sitterConfig.location,
  footerSubtitle: sitterConfig.footerSubtitle ?? null,
};

async function fetchSitterSettings(): Promise<SitterSettings> {
  const { data, error } = await supabase
    .from("sitter_settings")
    .select("*")
    .eq("key", "default")
    .maybeSingle();

  if (error || !data) return defaultSettings;

  return {
    whatsapp: data.whatsapp || defaultSettings.whatsapp,
    instagramUrl: data.instagram_url || defaultSettings.instagramUrl,
    instagramHandle: data.instagram_handle || defaultSettings.instagramHandle,
    fullName: data.full_name || defaultSettings.fullName,
    brandName: data.brand_name || defaultSettings.brandName,
    sitterName: data.sitter_name || defaultSettings.sitterName,
    location: data.location || defaultSettings.location,
    footerSubtitle: data.footer_subtitle ?? defaultSettings.footerSubtitle,
  };
}

export function useSitterSettings() {
  const query = useQuery({
    queryKey: ["sitter-settings"],
    queryFn: fetchSitterSettings,
    staleTime: 5 * 60 * 1000, // 5 min
  });

  const settings = query.data ?? defaultSettings;
  const whatsappLink = `https://wa.me/${settings.whatsapp}`;
  const whatsappLinkWithMessage = (msg: string) =>
    `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(msg)}`;

  return {
    ...query,
    settings,
    whatsappLink,
    whatsappLinkWithMessage,
  };
}
