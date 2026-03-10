import { ShieldCheck } from "lucide-react";
import { useSitterSettings } from "@/hooks/useSitterSettings";

const CTASection = () => {
  const settings = useSitterSettings();
  const whatsappLink = settings.whatsapp ? `https://wa.me/${settings.whatsapp}` : "#";

  return (
    <section className="relative section-padding overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-primary/90" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(255,255,255,0.15)_0%,_transparent_50%)]" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/30 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
      <div className="relative max-w-3xl mx-auto text-center text-primary-foreground">
        <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-xl px-6 py-3 rounded-full mb-10 border border-white/25">
          <ShieldCheck className="w-5 h-5 text-white" />
          <span className="font-heading font-semibold text-sm">
            Cuidado com base veterinária
          </span>
        </div>

        <h2 className="text-3xl md:text-5xl lg:text-6xl font-heading font-extrabold mb-6 leading-tight">
          Seu pet merece cuidado, carinho e segurança. 💛
        </h2>
        <p className="text-lg md:text-xl opacity-95 mb-12 leading-relaxed max-w-2xl mx-auto">
          Viaje tranquilo. Trabalhe tranquilo. Descanse tranquilo.
          <br />
          Eu cuido do seu melhor amigo com todo amor.
        </p>
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-12 py-5 rounded-2xl bg-white text-primary font-heading font-bold text-xl hover:scale-[1.03] hover:shadow-glow transition-all duration-300 shadow-soft-lg"
        >
          🐾 Agendar visita
        </a>
      </div>
    </section>
  );
};

export default CTASection;
