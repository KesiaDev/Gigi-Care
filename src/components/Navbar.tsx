import { useState } from "react";
import { Menu, X } from "lucide-react";

const links = [
  { href: "#sobre", label: "Sobre" },
  { href: "#servicos", label: "Serviços" },
  { href: "#depoimentos", label: "Depoimentos" },
  { href: "#galeria", label: "Galeria" },
  { href: "#faq", label: "FAQ" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <a href="#" className="font-heading font-bold text-xl text-foreground">
          🐾 Giovanna <span className="text-primary">Pet Sitter</span>
        </a>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-muted-foreground hover:text-primary font-heading font-semibold text-sm transition-colors"
            >
              {l.label}
            </a>
          ))}
          <a
            href="/tutor/login"
            className="px-5 py-2 rounded-full border border-primary text-primary font-heading font-bold text-sm hover:bg-primary/10 transition-colors"
          >
            Portal do Tutor
          </a>
          <a
            href="https://wa.me/5543991779992"
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2 rounded-full bg-primary text-primary-foreground font-heading font-bold text-sm hover:scale-105 transition-transform"
          >
            WhatsApp
          </a>
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden text-foreground"
          aria-label="Menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-background border-t border-border px-4 py-4 space-y-3">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block text-foreground font-heading font-semibold py-2"
            >
              {l.label}
            </a>
          ))}
          <a
            href="/tutor/login"
            onClick={() => setOpen(false)}
            className="block text-center px-5 py-3 rounded-full border border-primary text-primary font-heading font-bold"
          >
            Portal do Tutor
          </a>
          <a
            href="https://wa.me/5543991779992"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center px-5 py-3 rounded-full bg-primary text-primary-foreground font-heading font-bold"
          >
            WhatsApp
          </a>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
