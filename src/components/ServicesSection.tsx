import { Cat, Dog, Check } from "lucide-react";

const catServices = [
  "Alimentação e troca de água",
  "Limpeza da caixa de areia",
  "Enriquecimento ambiental",
  "Monitoramento comportamental",
  "Fotos e vídeos diários",
];

const dogServices = [
  "Alimentação",
  "Passeios",
  "Brincadeiras e gasto de energia",
  "Administração de medicação",
  "Atualizações diárias",
];

const seals = ["Segurança", "Amor", "Confiança"];

const ServicesSection = () => {
  return (
    <section id="servicos" className="section-padding bg-background">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-5xl font-heading font-bold text-foreground text-center mb-4">
          Atendimento domiciliar com{" "}
          <span className="text-gradient">carinho e responsabilidade</span>
        </h2>
        <p className="text-center text-muted-foreground mb-12 max-w-xl mx-auto">
          Serviços personalizados para cães e gatos
        </p>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Cats */}
          <div className="bg-lavender-soft rounded-2xl p-8 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center">
                <Cat className="w-7 h-7 text-accent-foreground" />
              </div>
              <h3 className="text-2xl font-heading font-bold text-accent-foreground">Para Gatos 🐱</h3>
            </div>
            <ul className="space-y-3">
              {catServices.map((s) => (
                <li key={s} className="flex items-center gap-3 text-foreground">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Dogs */}
          <div className="bg-rose-soft rounded-2xl p-8 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center">
                <Dog className="w-7 h-7 text-secondary-foreground" />
              </div>
              <h3 className="text-2xl font-heading font-bold text-secondary-foreground">Para Cães 🐶</h3>
            </div>
            <ul className="space-y-3">
              {dogServices.map((s) => (
                <li key={s} className="flex items-center gap-3 text-foreground">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex justify-center gap-6 flex-wrap">
          {seals.map((seal) => (
            <div
              key={seal}
              className="flex items-center gap-2 bg-sage-soft px-6 py-3 rounded-full font-heading font-semibold text-primary"
            >
              <Check className="w-5 h-5" />
              {seal}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
