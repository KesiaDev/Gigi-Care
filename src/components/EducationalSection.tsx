import { useState, useEffect } from "react";
import { AlertTriangle, Utensils, Pill, Brain, Droplets, Heart } from "lucide-react";

const slides = [
  {
    icon: Utensils,
    title: "Erros na alimentação",
    text: "Porções incorretas, alimentos proibidos ou horários irregulares podem causar problemas digestivos e nutricionais no seu pet.",
    emoji: "🍽️",
  },
  {
    icon: AlertTriangle,
    title: "Manejo inadequado",
    text: "Sem conhecimento técnico, o manejo pode gerar medo, estresse e até lesões no animal durante os cuidados.",
    emoji: "⚠️",
  },
  {
    icon: Pill,
    title: "Medicamentos incorretos",
    text: "Dosagem errada, horário trocado ou via de administração incorreta podem agravar o quadro clínico do pet.",
    emoji: "💊",
  },
  {
    icon: Brain,
    title: "Estresse e ansiedade",
    text: "Mudanças na rotina sem acompanhamento adequado podem desencadear comportamentos destrutivos e sofrimento emocional.",
    emoji: "😟",
  },
  {
    icon: Droplets,
    title: "Desidratação silenciosa",
    text: "A falta de monitoramento da ingestão de água pode levar a desidratação, especialmente em gatos e pets idosos.",
    emoji: "💧",
  },
  {
    icon: Heart,
    title: "Sinais clínicos ignorados",
    text: "Sem formação, alterações sutis como apatia, falta de apetite ou mudança nas fezes passam despercebidas.",
    emoji: "🩺",
  },
];

const EducationalSection = () => {
  const [current, setCurrent] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrent((prev) => (prev + 1) % slides.length);
        setIsAnimating(false);
      }, 400);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const slide = slides[current];
  const Icon = slide.icon;

  return (
    <section className="section-padding bg-beige-warm">
      <div className="max-w-3xl mx-auto text-center">
        <h2 className="text-3xl md:text-5xl font-heading font-bold text-foreground mb-6">
          Por que a escolha do cuidador{" "}
          <span className="text-gradient">importa?</span>
        </h2>

        <div className="bg-card rounded-2xl p-8 md:p-10 shadow-sm min-h-[280px] flex flex-col items-center justify-center relative overflow-hidden">
          <div
            className={`flex flex-col items-center transition-all duration-400 ${
              isAnimating ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"
            }`}
          >
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-5">
              <Icon className="w-8 h-8 text-primary" />
            </div>
            <p className="text-sm font-heading font-semibold text-muted-foreground uppercase tracking-widest mb-2">
              {slide.emoji} Atenção
            </p>
            <h3 className="text-xl md:text-2xl font-heading font-bold text-foreground mb-3">
              {slide.title}
            </h3>
            <p className="text-foreground/80 text-base md:text-lg leading-relaxed max-w-lg">
              {slide.text}
            </p>
          </div>

          {/* Dots */}
          <div className="flex gap-2 mt-6">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => {
                  setIsAnimating(true);
                  setTimeout(() => {
                    setCurrent(i);
                    setIsAnimating(false);
                  }, 400);
                }}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                  i === current
                    ? "bg-primary scale-125"
                    : "bg-primary/25 hover:bg-primary/40"
                }`}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>
        </div>

        <p className="text-primary font-heading font-bold text-xl mt-6">
          Seu pet merece alguém preparado. 🐾
        </p>
      </div>
    </section>
  );
};

export default EducationalSection;
