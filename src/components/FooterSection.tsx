import { Instagram } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSitterSettings } from "@/hooks/useSitterSettings";

const FooterSection = () => {
  const { t } = useTranslation();
  const { settings } = useSitterSettings();
  const whatsappLink = settings.whatsapp ? `https://wa.me/${settings.whatsapp}` : "#";

  return (
    <footer className="relative bg-foreground text-primary-foreground section-padding py-12 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_hsl(var(--primary)/0.15)_0%,_transparent_50%)]" />
      <div className="relative max-w-6xl mx-auto text-center">
        <h3 className="font-heading font-bold text-2xl mb-4">{settings.fullName}</h3>
        <p className="text-primary-foreground/70 mb-6">{settings.footerSubtitle ?? "Pet Sitter"}</p>

        <div className="flex justify-center gap-6 mb-6">
          {settings.instagramUrl && (
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 hover:scale-110 transition-all duration-200"
              aria-label="Instagram"
            >
              <Instagram className="w-5 h-5" />
            </a>
          )}
          {settings.whatsapp && (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 hover:scale-110 transition-all duration-200"
              aria-label="WhatsApp"
            >
              <span className="text-lg">💬</span>
            </a>
          )}
        </div>

        {settings.location && (
          <p className="text-primary-foreground/50 text-sm mb-2">📍 {settings.location}</p>
        )}
        <p className="text-primary-foreground/40 text-xs mb-4">
          {t("made_with_love")} 💛
        </p>
        <div className="flex justify-center gap-4 flex-wrap">
          <Link
            to="/privacy"
            className="text-primary-foreground/60 text-xs hover:text-primary-foreground/80 transition-colors underline"
          >
            {t("privacy_policy")}
          </Link>
          <Link
            to="/delete-account"
            className="text-primary-foreground/60 text-xs hover:text-primary-foreground/80 transition-colors underline"
          >
            Excluir conta
          </Link>
          <Link
            to="/login/tutor"
            className="text-primary-foreground/60 text-xs hover:text-primary-foreground/80 transition-colors underline"
          >
            {t("tutor_portal")}
          </Link>
          <Link
            to="/login/admin"
            className="text-primary-foreground/50 text-xs hover:text-primary-foreground/70 transition-colors underline"
          >
            {t("admin_access")}
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;
