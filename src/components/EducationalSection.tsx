import { AlertTriangle } from "lucide-react";

const EducationalSection = () => {
  return (
    <section className="section-padding bg-beige-warm">
      <div className="max-w-3xl mx-auto text-center">
        <h2 className="text-3xl md:text-5xl font-heading font-bold text-foreground mb-6">
          Por que a escolha do cuidador{" "}
          <span className="text-gradient">importa?</span>
        </h2>

        <div className="bg-card rounded-2xl p-8 md:p-10 shadow-sm">
          <div className="flex justify-center mb-6">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
              <AlertTriangle className="w-7 h-7 text-primary" />
            </div>
          </div>
          <p className="text-foreground text-lg leading-relaxed mb-4">
            Erros na alimentação, manejo inadequado ou administração incorreta de medicamentos
            podem causar <strong>estresse, desconforto ou problemas de saúde.</strong>
          </p>
          <p className="text-primary font-heading font-bold text-xl">
            Seu pet merece alguém preparado. 🐾
          </p>
        </div>
      </div>
    </section>
  );
};

export default EducationalSection;
