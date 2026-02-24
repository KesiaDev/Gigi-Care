import { Home, Heart, Clock, Eye, Shield } from "lucide-react";

const reasons = [
  { icon: Home, title: "Ambiente familiar", desc: "Seu pet fica no conforto do próprio lar" },
  { icon: Heart, title: "Menos estresse", desc: "Sem mudanças bruscas de ambiente" },
  { icon: Clock, title: "Rotina mantida", desc: "Horários de alimentação e passeios preservados" },
  { icon: Eye, title: "Atenção individualizada", desc: "Foco total no seu pet" },
  { icon: Shield, title: "Monitoramento responsável", desc: "Acompanhamento profissional contínuo" },
];

const WhyPetSitterSection = () => {
  return (
    <section className="section-padding bg-beige-warm">
      <div className="max-w-6xl mx-auto text-center">
        <h2 className="text-3xl md:text-5xl font-heading font-bold text-foreground mb-4">
          Seu pet se sente mais <span className="text-gradient">seguro em casa.</span>
        </h2>
        <p className="text-muted-foreground mb-12 max-w-xl mx-auto">
          Por que contratar uma pet sitter?
        </p>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mb-12">
          {reasons.map((r) => (
            <div key={r.title} className="bg-card rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-full bg-sage-soft flex items-center justify-center mx-auto mb-4">
                <r.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-heading font-bold text-sm mb-2">{r.title}</h3>
              <p className="text-muted-foreground text-xs">{r.desc}</p>
            </div>
          ))}
        </div>

        <p className="text-lg font-heading font-semibold text-primary italic">
          "O cuidado certo muda tudo no bem-estar do seu pet." 🐾
        </p>
      </div>
    </section>
  );
};

export default WhyPetSitterSection;
