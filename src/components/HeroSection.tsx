import sitterConfig, { heroImage } from "@/config/sitter";
import { useSitterSettings } from "@/hooks/useSitterSettings";
import { useTranslation } from "react-i18next";

const PawIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 64 64" fill="currentColor" className={className}>
    <ellipse cx="22" cy="14" rx="7" ry="9" />
    <ellipse cx="42" cy="14" rx="7" ry="9" />
    <ellipse cx="12" cy="30" rx="6" ry="8" />
    <ellipse cx="52" cy="30" rx="6" ry="8" />
    <path d="M32 56c-12 0-20-10-20-18s8-14 20-14 20 6 20 14-8 18-20 18z" />
  </svg>
);

const HeroSection = () => {
  const { t } = useTranslation();
  const settings = useSitterSettings();
  const whatsappLink = settings.whatsapp ? `https://wa.me/${settings.whatsapp}` : "#";

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background image with parallax feel */}
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt={`${sitterConfig.sitterName} com pets`}
          className="w-full h-full object-cover scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/55 to-foreground/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/40 via-transparent to-transparent" />
      </div>

      {/* Gradient orbs - modern mesh effect */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-1/4 right-1/3 w-64 h-64 bg-secondary/15 rounded-full blur-3xl animate-float" style={{ animationDelay: "2s" }} />

      {/* Floating paws - refined */}
      <PawIcon className="absolute top-24 right-24 w-10 h-10 text-secondary/40 paw-float" />
      <PawIcon className="absolute top-44 right-44 w-7 h-7 text-secondary/25 paw-float-delay" />
      <PawIcon className="absolute bottom-36 right-28 w-12 h-12 text-secondary/30 paw-float-delay-2" />
      <PawIcon className="absolute top-64 left-[18%] w-6 h-6 text-secondary/20 paw-float" />

      {/* Content - staggered animation */}
      <div className="relative z-10 section-padding max-w-3xl">
        <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 text-primary-foreground text-sm font-heading font-semibold mb-8 animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
          🐾 {sitterConfig.tagline}
        </span>
        <h1 className="text-4xl md:text-6xl lg:text-7xl xl:text-8xl font-heading font-extrabold text-primary-foreground leading-[1.1] mb-6 tracking-tight animate-fade-in" style={{ animationDelay: "0.1s" }}>
          {t("hero_title")}{" "}
          <span className="bg-gradient-to-r from-secondary to-amber-400 bg-clip-text text-transparent">
            {t("hero_title_highlight")}
          </span>
        </h1>
        <p className="text-lg md:text-xl text-primary-foreground/90 font-body max-w-xl mb-12 leading-relaxed animate-fade-in" style={{ animationDelay: "0.2s" }}>
          {t("hero_subtitle")}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 animate-fade-in" style={{ animationDelay: "0.3s" }}>
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-primary text-primary-foreground font-heading font-bold text-lg hover:scale-[1.03] transition-all duration-300 shadow-glow-sm hover:shadow-glow border border-white/10"
          >
            <span className="group-hover:scale-110 transition-transform">🐾</span> {t("whatsapp_cta")}
          </a>
          <a
            href="#servicos"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-white/10 text-primary-foreground font-heading font-semibold text-lg backdrop-blur-xl border border-white/25 hover:bg-white/20 hover:border-white/40 transition-all duration-300"
          >
            💛 {t("services_cta")}
          </a>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
