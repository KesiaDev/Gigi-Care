import sitterConfig, { profileImage } from "@/config/sitter";
import { useSitterSettings } from "@/hooks/useSitterSettings";
import { GraduationCap, Dog, Cat, Pill } from "lucide-react";

const cards = [
  { icon: GraduationCap, title: "Conhecimento veterinário", color: "bg-sage-soft text-sage" },
  { icon: Dog, title: "Experiência com cães", color: "bg-rose-soft text-secondary-foreground" },
  { icon: Cat, title: "Especial cuidado com gatos", color: "bg-lavender-soft text-accent-foreground" },
  { icon: Pill, title: "Administração de medicamentos", color: "bg-blue-gray-soft text-foreground" },
];

const AboutSection = () => {
  const settings = useSitterSettings();

  return (
    <section id="sobre" className="section-padding bg-background relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent" />
      <div className="relative max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-5xl font-heading font-extrabold text-foreground text-center mb-4">
          Quem vai cuidar do seu <span className="gradient-text">melhor amigo?</span>
        </h2>
        <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
          Conheça a {settings.fullName}
        </p>

        <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
          <div className="flex justify-center">
            <div className="relative">
              <div className="w-72 h-72 md:w-80 md:h-80 rounded-full overflow-hidden border-4 border-primary/20 shadow-soft-lg ring-2 ring-primary/10">
                <img
                  src={profileImage}
                  alt={`${sitterConfig.fullName} - Pet Sitter`}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-6 py-2 rounded-full font-heading font-bold text-sm shadow-glow-sm">
                {settings.instagramHandle}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <ul className="space-y-3 text-foreground font-body text-lg">
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">🎓</span>
                <span>Estudante de <strong>Medicina Veterinária</strong> (9º/10º semestre)</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">🐾</span>
                <span>Experiência comprovada como pet sitter</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">💚</span>
                <span>Atendimento humanizado e individualizado</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">📸</span>
                <span>Atualizações constantes ao tutor</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">🐶</span>
                <span>Pet Sitter e Dog Walker em {settings.location}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">💜</span>
                <span>Apaixonada por todas as espécies de animais</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cards.map((card) => (
            <div
              key={card.title}
              className={`${card.color} rounded-2xl p-6 text-center hover:scale-[1.03] transition-all duration-300 shadow-soft hover:shadow-card-hover border border-transparent`}
            >
              <card.icon className="w-10 h-10 mx-auto mb-3" />
              <p className="font-heading font-semibold text-sm">{card.title}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
