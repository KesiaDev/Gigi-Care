import { useState } from "react";
import { Smartphone, BarChart3, Gift, Activity, ChevronRight, ShieldCheck } from "lucide-react";

const tabs = [
  {
    id: "card",
    label: "Cartão Digital",
    icon: Smartphone,
    title: "Cartão Digital do Pet",
    description: "Seu pet ganha um cartão digital exclusivo com QR Code. Acesse a qualquer momento o status de saúde, histórico de visitas e informações importantes.",
  },
  {
    id: "report",
    label: "Relatório de Visita",
    icon: BarChart3,
    title: "Relatório Completo por Visita",
    description: "Após cada visita você recebe um relatório detalhado: alimentação, hidratação, comportamento, medicação e observações — com fotos e vídeos.",
  },
  {
    id: "loyalty",
    label: "Fidelidade",
    icon: Gift,
    title: "Cartão Fidelidade Digital",
    description: "Cada visita conta! Acompanhe o progresso no cartão fidelidade e ganhe benefícios exclusivos. A 10ª visita é por nossa conta. 🎁",
  },
  {
    id: "dashboard",
    label: "Dashboard ao Vivo",
    icon: Activity,
    title: "Dashboard do Seu Pet",
    description: "Acompanhe peso, humor, alimentação e histórico completo do seu pet em um painel visual e intuitivo — como um prontuário veterinário digital.",
  },
];

const CardMockup = () => (
  <div className="bg-card rounded-2xl shadow-lg overflow-hidden border border-border w-full max-w-[280px] mx-auto">
    <div className="h-32 bg-sage-soft flex items-center justify-center relative">
      <span className="text-5xl">🐕</span>
      <span className="absolute bottom-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-800">Estável</span>
    </div>
    <div className="p-4 space-y-2">
      <h4 className="font-heading font-bold text-foreground text-center text-sm">Luna</h4>
      <p className="text-[10px] text-muted-foreground text-center">Golden Retriever • 3 anos</p>
      <div className="flex justify-center gap-1">
        <span className="text-[8px] font-bold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">Vacinada</span>
        <span className="text-[8px] font-bold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">Castrada</span>
      </div>
      <div className="bg-background rounded-lg p-2 border border-border text-[10px]">
        <p className="font-semibold text-muted-foreground mb-1">Última visita</p>
        <div className="grid grid-cols-2 gap-0.5 text-muted-foreground">
          <span>🍽️ Comeu bem</span>
          <span>💧 Hidratada</span>
          <span>🧠 Calma</span>
          <span>💊 N/A</span>
        </div>
      </div>
      <div className="flex items-center justify-center gap-1 border-t border-border pt-2">
        <ShieldCheck className="w-3 h-3 text-primary" />
        <span className="text-[9px] font-heading font-bold text-primary">Gigi Care</span>
      </div>
    </div>
  </div>
);

const ReportMockup = () => (
  <div className="bg-card rounded-2xl shadow-lg border border-border w-full max-w-[280px] mx-auto p-4 space-y-3">
    <div className="flex items-center gap-2 border-b border-border pb-2">
      <span className="text-lg">📋</span>
      <div>
        <p className="font-heading font-bold text-foreground text-xs">Relatório de Visita</p>
        <p className="text-[10px] text-muted-foreground">26 de fevereiro, 2026</p>
      </div>
    </div>
    {[
      { icon: "🍽️", label: "Alimentação", value: "Comeu toda a ração", status: "✅" },
      { icon: "💧", label: "Hidratação", value: "Bebeu normalmente", status: "✅" },
      { icon: "🧠", label: "Comportamento", value: "Brincalhona e ativa", status: "✅" },
      { icon: "💊", label: "Medicação", value: "Não necessário", status: "—" },
      { icon: "🚶", label: "Evacuação", value: "Normal", status: "✅" },
    ].map((item) => (
      <div key={item.label} className="flex items-center justify-between text-[10px]">
        <div className="flex items-center gap-1.5">
          <span>{item.icon}</span>
          <span className="font-semibold text-foreground">{item.label}</span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <span>{item.value}</span>
          <span>{item.status}</span>
        </div>
      </div>
    ))}
    <div className="bg-background rounded-lg p-2 border border-border">
      <p className="text-[10px] font-semibold text-muted-foreground mb-1">📸 Fotos e vídeos enviados</p>
      <div className="flex gap-1">
        {["🐶", "🏠", "🦴"].map((e, i) => (
          <div key={i} className="w-12 h-12 rounded-lg bg-sage-soft flex items-center justify-center text-lg">{e}</div>
        ))}
      </div>
    </div>
    <p className="text-[9px] text-muted-foreground italic">"Luna ficou super tranquila hoje. Brincou bastante no quintal!"</p>
  </div>
);

const LoyaltyMockup = () => {
  const total = 10;
  const completed = 7;
  return (
    <div className="bg-card rounded-2xl shadow-lg border border-border w-full max-w-[280px] mx-auto p-4 space-y-3">
      <div className="text-center">
        <span className="text-3xl">🎁</span>
        <h4 className="font-heading font-bold text-foreground text-sm mt-1">Cartão Fidelidade</h4>
        <p className="text-[10px] text-muted-foreground">Luna • Golden Retriever</p>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={`aspect-square rounded-xl flex items-center justify-center text-lg border-2 transition-all ${
              i < completed
                ? "bg-primary/10 border-primary"
                : i === total - 1
                ? "border-dashed border-primary/40 bg-primary/5"
                : "border-border bg-background"
            }`}
          >
            {i < completed ? "🐾" : i === total - 1 ? "🎉" : ""}
          </div>
        ))}
      </div>
      <div className="text-center">
        <p className="text-xs font-heading font-bold text-foreground">{completed}/{total} visitas</p>
        <p className="text-[10px] text-muted-foreground">Faltam {total - completed} para a visita grátis!</p>
      </div>
      <div className="bg-primary/5 rounded-xl p-2 border border-primary/20 text-center">
        <p className="text-[10px] font-bold text-primary">🎁 Prêmio: 10ª visita GRÁTIS</p>
      </div>
    </div>
  );
};

const DashboardMockup = () => (
  <div className="bg-card rounded-2xl shadow-lg border border-border w-full max-w-[280px] mx-auto p-4 space-y-3">
    <div className="flex items-center justify-between">
      <div>
        <p className="font-heading font-bold text-foreground text-xs">Dashboard - Luna</p>
        <p className="text-[10px] text-muted-foreground">Atualizado em tempo real</p>
      </div>
      <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
    </div>
    <div className="grid grid-cols-2 gap-2">
      {[
        { label: "Peso", value: "12.5 kg", trend: "↗ +0.3", icon: "⚖️" },
        { label: "Humor", value: "Feliz", trend: "Estável", icon: "😊" },
        { label: "Visitas", value: "7", trend: "Este mês: 3", icon: "📅" },
        { label: "Saúde", value: "Ótima", trend: "Sem alertas", icon: "💚" },
      ].map((item) => (
        <div key={item.label} className="bg-background rounded-xl p-2 border border-border">
          <div className="flex items-center gap-1 mb-1">
            <span className="text-sm">{item.icon}</span>
            <span className="text-[9px] text-muted-foreground">{item.label}</span>
          </div>
          <p className="text-xs font-heading font-bold text-foreground">{item.value}</p>
          <p className="text-[8px] text-muted-foreground">{item.trend}</p>
        </div>
      ))}
    </div>
    <div className="bg-background rounded-xl p-2 border border-border">
      <p className="text-[9px] font-semibold text-muted-foreground mb-2">Histórico de peso</p>
      <div className="flex items-end gap-1 h-12">
        {[60, 65, 62, 68, 70, 72, 75, 78, 80, 82, 85, 83].map((h, i) => (
          <div
            key={i}
            className="flex-1 rounded-t bg-primary/30 hover:bg-primary/50 transition-colors"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
      <div className="flex justify-between text-[7px] text-muted-foreground mt-1">
        <span>Jan</span>
        <span>Jun</span>
        <span>Dez</span>
      </div>
    </div>
  </div>
);

const mockups: Record<string, React.FC> = {
  card: CardMockup,
  report: ReportMockup,
  loyalty: LoyaltyMockup,
  dashboard: DashboardMockup,
};

const TechShowcaseSection = () => {
  const [activeTab, setActiveTab] = useState("card");
  const ActiveMockup = mockups[activeTab];
  const activeData = tabs.find((t) => t.id === activeTab)!;

  return (
    <section id="tecnologia" className="section-padding bg-foreground text-primary-foreground">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <span className="text-xs font-heading font-bold tracking-widest uppercase text-primary-foreground/50 mb-2 block">
            Exclusivo Gigi Care
          </span>
          <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
            Tecnologia a Serviço do{" "}
            <span className="text-secondary">Cuidado</span>
          </h2>
          <p className="text-primary-foreground/60 font-body max-w-xl mx-auto text-sm">
            Cada pet atendido pela Gigi ganha acesso a um ecossistema digital completo.
            Transparência e acompanhamento como você nunca viu.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
          {/* Tabs à esquerda */}
          <div className="space-y-3 order-2 md:order-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full text-left rounded-2xl p-4 transition-all flex items-start gap-4 group ${
                    isActive
                      ? "bg-primary-foreground/10 border border-primary-foreground/20"
                      : "hover:bg-primary-foreground/5 border border-transparent"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
                      isActive ? "bg-secondary text-secondary-foreground" : "bg-primary-foreground/10"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-heading font-bold text-sm">{tab.title}</h3>
                      <ChevronRight
                        className={`w-4 h-4 transition-transform ${isActive ? "rotate-90" : "group-hover:translate-x-1"}`}
                      />
                    </div>
                    {isActive && (
                      <p className="text-primary-foreground/60 text-xs mt-1.5 font-body leading-relaxed">
                        {tab.description}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Mockup à direita */}
          <div className="order-1 md:order-2 flex justify-center">
            <div className="relative">
              {/* Phone frame */}
              <div className="bg-primary-foreground/5 rounded-[2rem] p-3 border border-primary-foreground/10 shadow-2xl">
                <div className="bg-background rounded-[1.5rem] p-3 overflow-hidden">
                  <ActiveMockup />
                </div>
              </div>
              {/* Glow effect */}
              <div className="absolute -inset-4 bg-secondary/10 rounded-[3rem] blur-3xl -z-10" />
            </div>
          </div>
        </div>

        <div className="mt-12 text-center">
          <a
            href="https://wa.me/5543991779992?text=Quero%20saber%20mais%20sobre%20o%20acompanhamento%20digital%20do%20meu%20pet"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-secondary text-secondary-foreground font-heading font-bold text-sm hover:scale-105 transition-transform shadow-lg"
          >
            💬 Quero esse cuidado para meu pet
          </a>
        </div>
      </div>
    </section>
  );
};

export default TechShowcaseSection;
