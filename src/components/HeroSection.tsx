import heroImage from "@/assets/hero-image.jpg";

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
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Giovanna com pets"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/70 via-foreground/50 to-transparent" />
      </div>

      {/* Floating paws */}
      <PawIcon className="absolute top-20 right-20 w-8 h-8 text-secondary paw-float opacity-30" />
      <PawIcon className="absolute top-40 right-40 w-6 h-6 text-lavender paw-float-delay opacity-20" />
      <PawIcon className="absolute bottom-32 right-24 w-10 h-10 text-secondary paw-float-delay-2 opacity-25" />
      <PawIcon className="absolute top-60 left-[20%] w-5 h-5 text-secondary paw-float opacity-20" />

      {/* Content */}
      <div className="relative z-10 section-padding max-w-3xl">
        <span className="inline-block px-4 py-1.5 rounded-full bg-primary/20 text-primary-foreground text-sm font-heading font-semibold mb-6 backdrop-blur-sm">
          🐾 Pet Sitter em Londrina
        </span>
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-heading font-bold text-primary-foreground leading-tight mb-6">
          Cuidando do seu pet como se fosse{" "}
          <span className="text-secondary">meu.</span>
        </h1>
        <p className="text-lg md:text-xl text-primary-foreground/80 font-body max-w-xl mb-10 leading-relaxed">
          Amor, responsabilidade e conhecimento veterinário para que você fique tranquilo.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <a
            href="https://wa.me/5543991779992"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-primary text-primary-foreground font-heading font-bold text-lg hover:scale-105 transition-transform shadow-lg"
          >
            🐾 Falar no WhatsApp
          </a>
          <a
            href="#servicos"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-primary-foreground/10 text-primary-foreground font-heading font-semibold text-lg backdrop-blur-sm border border-primary-foreground/20 hover:bg-primary-foreground/20 transition-colors"
          >
            💛 Conhecer os serviços
          </a>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
