const steps = [
  { number: "1", title: "Visita prévia", desc: "Conheço o pet e o ambiente antes de iniciar" },
  { number: "2", title: "Anamnese detalhada", desc: "Levantamento completo sobre saúde e rotina" },
  { number: "3", title: "Rotina personalizada", desc: "Plano de cuidados sob medida para o pet" },
  { number: "4", title: "Monitoramento em cada visita", desc: "Observação atenta de comportamento e saúde" },
  { number: "5", title: "Envio de fotos e vídeos", desc: "Atualizações em tempo real para o tutor" },
  { number: "6", title: "Relatório ao tutor", desc: "Feedback completo sobre cada atendimento" },
];

const ProtocolSection = () => {
  return (
    <section className="section-padding bg-background">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl md:text-5xl font-heading font-bold text-foreground text-center mb-4">
          Como funciona o <span className="text-gradient">cuidado</span>
        </h2>
        <p className="text-center text-muted-foreground mb-12">
          Um protocolo pensado para a segurança do seu pet
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {steps.map((step) => (
            <div
              key={step.number}
              className="bg-card rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex items-start gap-4"
            >
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                <span className="text-primary-foreground font-heading font-bold text-lg">
                  {step.number}
                </span>
              </div>
              <div>
                <h3 className="font-heading font-bold text-foreground mb-1">{step.title}</h3>
                <p className="text-muted-foreground text-sm">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProtocolSection;
