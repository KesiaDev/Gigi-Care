import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSitterSettings } from "@/hooks/useSitterSettings";

const Navbar = () => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const settings = useSitterSettings();

  const links = [
    { href: "#sobre", label: t("nav_about") },
    { href: "#servicos", label: t("nav_services") },
    { href: "#depoimentos", label: t("nav_testimonials") },
    { href: "#galeria", label: t("nav_gallery") },
    { href: "#faq", label: t("nav_faq") },
  ];
  const whatsappLink = settings.whatsapp ? `https://wa.me/${settings.whatsapp}` : "#";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-2xl border-b border-border/50 shadow-soft-lg">
      <div className="max-w-6xl mx-auto px-4 h-16 md:h-[72px] flex items-center justify-between">
        <a href="#" className="font-heading font-bold text-xl md:text-2xl text-foreground hover:opacity-90 transition-opacity">
          <span className="text-primary">🐾</span> {settings.sitterName}{" "}
          <span className="text-primary font-extrabold">Pet Sitter</span>
        </a>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="px-4 py-2 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/5 font-heading font-semibold text-sm transition-all duration-200"
            >
              {l.label}
            </a>
          ))}
          <div className="h-6 w-px bg-border mx-2" />
          <Link
            to="/petsitters"
            className="px-4 py-2.5 rounded-xl border-2 border-primary/30 text-primary font-heading font-bold text-sm hover:bg-primary/10 hover:border-primary/50 transition-all duration-200"
          >
            {t("find_pet_sitters")}
          </Link>
          <Link
            to="/onboarding"
            className="px-4 py-2.5 rounded-xl border-2 border-primary/30 text-primary font-heading font-bold text-sm hover:bg-primary/10 hover:border-primary/50 transition-all duration-200"
          >
            {t("want_to_be_pet_sitter")}
          </Link>
          <Link
            to="/login"
            className="px-4 py-2.5 rounded-xl border-2 border-primary/30 text-primary font-heading font-bold text-sm hover:bg-primary/10 hover:border-primary/50 transition-all duration-200"
          >
            {t("tutor_portal")}
          </Link>
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-heading font-bold text-sm hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shadow-glow-sm"
          >
            WhatsApp
          </a>
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 rounded-xl text-foreground hover:bg-muted transition-colors"
          aria-label="Menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu - slide in */}
      {open && (
        <div className="md:hidden bg-card/98 backdrop-blur-xl border-t border-border px-4 py-5 space-y-2 animate-scale-in origin-top">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block px-4 py-3 rounded-xl text-foreground font-heading font-semibold hover:bg-primary/5 transition-colors"
            >
              {l.label}
            </a>
          ))}
          <div className="h-px bg-border my-2" />
          <Link
            to="/petsitters"
            onClick={() => setOpen(false)}
            className="block text-center px-5 py-3.5 rounded-xl border-2 border-primary/40 text-primary font-heading font-bold hover:bg-primary/5"
          >
            {t("find_pet_sitters")}
          </Link>
          <Link
            to="/onboarding"
            onClick={() => setOpen(false)}
            className="block text-center px-5 py-3.5 rounded-xl border-2 border-primary/40 text-primary font-heading font-bold hover:bg-primary/5"
          >
            {t("want_to_be_pet_sitter")}
          </Link>
          <Link
            to="/login"
            onClick={() => setOpen(false)}
            className="block text-center px-5 py-3.5 rounded-xl border-2 border-primary/40 text-primary font-heading font-bold hover:bg-primary/5"
          >
            {t("tutor_portal")}
          </Link>
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center px-5 py-3.5 rounded-xl bg-primary text-primary-foreground font-heading font-bold"
          >
            WhatsApp
          </a>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
