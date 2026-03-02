import { Instagram } from "lucide-react";
import { Link } from "react-router-dom";

const FooterSection = () => {
  return (
    <footer className="bg-foreground text-primary-foreground section-padding py-12">
      <div className="max-w-6xl mx-auto text-center">
        <h3 className="font-heading font-bold text-2xl mb-4">Giovanna Trindade</h3>
        <p className="text-primary-foreground/70 mb-6">Pet Sitter | Estudante de Medicina Veterinária</p>

        <div className="flex justify-center gap-6 mb-6">
          <a
            href="https://www.instagram.com/gigistudy.vet/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-12 h-12 rounded-full bg-primary-foreground/10 flex items-center justify-center hover:bg-primary-foreground/20 transition-colors"
            aria-label="Instagram"
          >
            <Instagram className="w-5 h-5" />
          </a>
          <a
            href="https://wa.me/5543991779992"
            target="_blank"
            rel="noopener noreferrer"
            className="w-12 h-12 rounded-full bg-primary-foreground/10 flex items-center justify-center hover:bg-primary-foreground/20 transition-colors"
            aria-label="WhatsApp"
          >
            <span className="text-lg">💬</span>
          </a>
        </div>

        <p className="text-primary-foreground/50 text-sm mb-2">📍 Londrina - PR</p>
        <p className="text-primary-foreground/40 text-xs mb-4">
          Feito com amor para cães e gatos 💛
        </p>
        <div className="flex justify-center gap-4">
          <Link
            to="/tutor/login"
            className="text-primary-foreground/60 text-xs hover:text-primary-foreground/80 transition-colors underline"
          >
            Portal do Tutor
          </Link>
          <Link
            to="/admin/login"
            className="text-primary-foreground/50 text-xs hover:text-primary-foreground/70 transition-colors underline"
          >
            Acesso Adm
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;
