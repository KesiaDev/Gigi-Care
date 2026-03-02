import { Stethoscope, Eye, ShieldCheck, MessageCircle, HeartHandshake, Camera, Syringe, Star } from "lucide-react";

const items = [
  { icon: Stethoscope, text: "Formação em Medicina Veterinária" },
  { icon: Eye, text: "Observação de sinais clínicos" },
  { icon: Camera, text: "Fotos e relatórios a cada visita" },
  { icon: MessageCircle, text: "Chat em tempo real com o tutor" },
  { icon: Syringe, text: "Controle de vacinas com alertas" },
  { icon: Star, text: "Avaliação e feedback por visita" },
  { icon: ShieldCheck, text: "Status ao vivo: a caminho / chegou" },
  { icon: HeartHandshake, text: "Foco no bem-estar total" },
];

const DifferentialSection = () => {
  return (
    <section className="section-padding bg-sage-soft">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl md:text-5xl font-heading font-bold text-foreground mb-4">
          Não é apenas carinho.
          <br />
          É <span className="text-gradient">preparo técnico.</span>
        </h2>
        <p className="text-muted-foreground mb-12">
          Ela não é "apenas uma cuidadora" — é uma pet sitter com base veterinária.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-6">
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

export default DifferentialSection;
