/**
 * Configuração do Pet Sitter
 * Edite este arquivo para personalizar o app para qualquer petsitter.
 */

// Imports padrão (podem ser substituídos por URLs externas)
import heroImageDefault from "@/assets/hero-image.jpg";
import profileImageDefault from "@/assets/giovanna-profile.png";

export interface SitterConfig {
  /** Nome da pet sitter (ex: "Giovanna") */
  sitterName: string;
  /** Nome completo (ex: "Giovanna Trindade") */
  fullName: string;
  /** Marca/empresa (ex: "Gigi Care") */
  brandName: string;
  /** Tagline da hero (ex: "Pet Sitter em Londrina") */
  tagline: string;
  /** Cidade e estado (ex: "Londrina - PR") */
  location: string;
  /** Número WhatsApp com DDI, sem + (ex: "5543991779992") */
  whatsapp: string;
  /** URL do Instagram (ex: "https://www.instagram.com/gigistudy.vet/") */
  instagramUrl: string;
  /** Handle do Instagram para exibição (ex: "@gigistudy.vet") */
  instagramHandle: string;
  /** URL da imagem hero (ou null para usar default) */
  heroImageUrl?: string | null;
  /** URL da foto de perfil (ou null para usar default) */
  profileImageUrl?: string | null;
  /** Placeholder do email no login admin */
  adminEmailPlaceholder?: string;
  /** Subtítulo do rodapé (ex: "Pet Sitter | Estudante de Medicina Veterinária") */
  footerSubtitle?: string;
  /** Nome do app na Play Store / PWA (ex: "Giovanna Pet Sitter") — padrão: fullName + " Pet Sitter" */
  appName?: string;
  /** Nome curto no ícone do celular (ex: "Giovanna Pet") — máx. ~12 caracteres */
  shortAppName?: string;
}

const config: SitterConfig = {
  sitterName: "Giovanna",
  fullName: "Giovanna Trindade",
  brandName: "Gigi Care",
  tagline: "Pet Sitter em Londrina",
  location: "Londrina - PR",
  whatsapp: "5543991779992",
  instagramUrl: "https://www.instagram.com/gigistudy.vet/",
  instagramHandle: "@gigistudy.vet",
  heroImageUrl: null,
  profileImageUrl: null,
  adminEmailPlaceholder: "admin@gigipetsitter.com.br",
  footerSubtitle: "Pet Sitter | Estudante de Medicina Veterinária",
  appName: "Gigi Care Pet Sitter",
  shortAppName: "Gigi Care",
};

/** Horários da agenda: 6h às 22h */
export const AGENDA_HOURS = Array.from({ length: 17 }, (_, i) =>
  `${(i + 6).toString().padStart(2, "0")}:00`
);

/** URL do WhatsApp para link direto */
export const whatsappLink = `https://wa.me/${config.whatsapp}`;

/** URL do WhatsApp com mensagem pré-definida */
export const whatsappLinkWithMessage = (message: string) =>
  `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(message)}`;

/** Imagem hero (usa default se não houver URL) */
export const heroImage = config.heroImageUrl || heroImageDefault;

/** Imagem de perfil (usa default se não houver URL) */
export const profileImage = config.profileImageUrl || profileImageDefault;

export default config;
