import { Stethoscope, Pill, Brain, MessageCircle, HeartHandshake } from "lucide-react";

const items = [
  { icon: Stethoscope, text: "Observação de sinais clínicos" },
  { icon: Pill, text: "Administração correta de medicamentos" },
  { icon: Brain, text: "Identificação de alterações comportamentais" },
  { icon: MessageCircle, text: "Comunicação clara com o tutor" },
  { icon: HeartHandshake, text: "Cuidado individualizado" },
];

const ProfessionalDifferentialSection = () => {
  return (
    <section className="section-padding bg-sage-soft">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl md:text-5xl font-heading font-bold text-foreground mb-4">
          Atendimento com base em{" "}
          <span className="text-gradient">formação veterinária.</span>
        </h2>
        <p className="text-muted-foreground mb-4 max-w-2xl mx-auto text-lg">
          Muito além de alimentar e limpar.
        </p>
        <p className="text-muted-foreground mb-12 max-w-2xl mx-auto">
          Monitoro sinais clínicos, comportamento, ingestão de água, apetite e bem-estar geral.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {items.map((item) => (
            <div
              key={item.text}
              className="bg-card rounded-2xl p-6 shadow-sm hover:shadow-md transition-all hover:scale-105 flex flex-col items-center gap-3"
            >
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                <item.icon className="w-7 h-7 text-primary" />
              </div>
              <p className="font-heading font-semibold text-foreground">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProfessionalDifferentialSection;
