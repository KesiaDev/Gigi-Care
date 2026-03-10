import { useState, useMemo } from "react";
import { Smartphone, BarChart3, Gift, Activity, ChevronRight, ShieldCheck, MessageCircle, Syringe, Star, Camera } from "lucide-react";
import sitterConfig from "@/config/sitter";
import { useSitterSettings } from "@/hooks/useSitterSettings";

const getTabs = (sitterName: string) => [
  {
    id: "card",
    label: "Cartão Digital",
    icon: Smartphone,
    title: "Cartão Digital do Pet",
    description: "Seu pet ganha um cartão digital exclusivo com QR Code. Acesse a qualquer momento o status de saúde, histórico de visitas e informações importantes.",
  },
  {
    id: "report",
    label: "Relatório + Fotos",
    icon: Camera,
    title: "Relatório com Fotos da Visita",
    description: "Após cada visita você recebe um relatório detalhado com fotos reais do seu pet — alimentação, hidratação, comportamento e momentos fofos capturados.",
  },
  {
    id: "chat",
    label: "Chat em Tempo Real",
    icon: MessageCircle,
    title: "Chat Direto com a Pet Sitter",
    description: `Converse em tempo real com a ${sitterName} pelo portal. Tire dúvidas, envie recados e acompanhe tudo sem sair da plataforma. 💬`,
  },
  {
    id: "vaccines",
    label: "Vacinas",
    icon: Syringe,
    title: "Controle de Vacinas",
    description: "Histórico completo de vacinas com alertas automáticos de vencimento. Nunca mais perca uma data importante. 💉",
  },
  {
    id: "rating",
    label: "Avaliação",
    icon: Star,
    title: "Avaliação de Visitas",
    description: "Avalie cada visita com estrelas e feedback. Sua opinião ajuda a melhorar o cuidado continuamente. ⭐",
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
    description: `Acompanhe peso, humor, alimentação e histórico completo — com status em tempo real de quando a ${sitterName} está a caminho ou chegou. 🚗`,
  },
];

const CardMockup = () => (
  <div className="bg-card rounded-2xl shadow-lg overflow-hidden border border-border w-full max-w-[280px] mx-auto">
    <div className="h-32 bg-sage-soft flex items-center justify-center relative">
      <span className="text-5xl">🐕</span>
      <span className="absolute bottom-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-800">Estável</span>
    </div>
    <div className="p-4 space-y-2">
      <h4 className="font-heading font-bold text-foreground text-center text-sm">Seu pet</h4>
      <p className="text-[10px] text-muted-foreground text-center">Raça • Idade</p>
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
        <span className="text-[9px] font-heading font-bold text-primary">{sitterConfig.brandName}</span>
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
    <p className="text-[9px] text-muted-foreground italic">"Relatório personalizado após cada visita"</p>
  </div>
);

const ChatMockup = () => (
  <div className="bg-card rounded-2xl shadow-lg border border-border w-full max-w-[280px] mx-auto p-4 space-y-3">
    <div className="flex items-center gap-2 border-b border-border pb-2">
      <span className="text-lg">💬</span>
      <div>
        <p className="font-heading font-bold text-foreground text-xs">Chat — Seu pet</p>
        <p className="text-[10px] text-muted-foreground">Pet Sitter • Online</p>
      </div>
      <span className="ml-auto w-2 h-2 rounded-full bg-green-500 animate-pulse" />
    </div>
    <div className="space-y-2">
      <div className="flex justify-start"><div className="bg-muted rounded-2xl rounded-bl-md px-3 py-2 text-[10px] text-foreground max-w-[75%]">Mensagens em tempo real com a pet sitter 🐾</div></div>
      <div className="flex justify-end"><div className="bg-primary text-primary-foreground rounded-2xl rounded-br-md px-3 py-2 text-[10px] max-w-[75%]">Perguntas e respostas</div></div>
      <div className="flex justify-start"><div className="bg-muted rounded-2xl rounded-bl-md px-3 py-2 text-[10px] text-foreground max-w-[75%]">Relatórios e fotos da visita ✅</div></div>
    </div>
    <div className="flex gap-2 pt-1 border-t border-border">
      <div className="flex-1 bg-background rounded-xl border border-border px-3 py-1.5 text-[9px] text-muted-foreground">Digite sua mensagem...</div>
      <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center"><MessageCircle className="w-3 h-3 text-primary-foreground" /></div>
    </div>
  </div>
);

const VaccineMockup = () => (
  <div className="bg-card rounded-2xl shadow-lg border border-border w-full max-w-[280px] mx-auto p-4 space-y-3">
    <div className="flex items-center gap-2 border-b border-border pb-2">
      <span className="text-lg">💉</span>
      <p className="font-heading font-bold text-foreground text-xs">Vacinas — Seu pet</p>
    </div>
    {[
      { name: "V10 (Polivalente)", date: "15/01/2026", exp: "15/01/2027", ok: true },
      { name: "Antirrábica", date: "20/03/2025", exp: "20/03/2026", ok: false },
      { name: "Giárdia", date: "10/08/2025", exp: "10/02/2026", ok: false },
    ].map((v) => (
      <div key={v.name} className="flex items-center gap-2">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${v.ok ? "bg-green-100" : "bg-destructive/10"}`}>
          {v.ok ? <Syringe className="w-4 h-4 text-green-700" /> : <span className="text-xs">⚠️</span>}
        </div>
        <div className="flex-1">
          <p className="text-[10px] font-heading font-bold text-foreground">{v.name}</p>
          <p className={`text-[9px] ${v.ok ? "text-muted-foreground" : "text-destructive font-bold"}`}>
            Vence: {v.exp} {!v.ok && "• VENCIDA"}
          </p>
        </div>
      </div>
    ))}
    <div className="bg-destructive/5 rounded-xl p-2 border border-destructive/20 text-center">
      <p className="text-[9px] font-bold text-destructive">⚠️ 2 vacinas precisam de atenção</p>
    </div>
  </div>
);

const RatingMockup = () => (
  <div className="bg-card rounded-2xl shadow-lg border border-border w-full max-w-[280px] mx-auto p-4 space-y-3">
    <div className="flex items-center gap-2 border-b border-border pb-2">
      <span className="text-lg">⭐</span>
      <div>
        <p className="font-heading font-bold text-foreground text-xs">Avaliação da Visita</p>
        <p className="text-[10px] text-muted-foreground">26 de fevereiro, 2026</p>
      </div>
    </div>
    <div className="text-center py-2">
      <div className="flex justify-center gap-1 mb-2">
        {[1,2,3,4,5].map((s) => <Star key={s} className="w-6 h-6 text-yellow-400 fill-yellow-400" />)}
      </div>
      <p className="text-xs font-heading font-bold text-foreground">5.0 — Excelente!</p>
    </div>
    <div className="bg-background rounded-xl p-3 border border-border">
      <p className="text-[10px] text-muted-foreground italic">"Avalie cada visita com estrelas e comentários. Sua opinião ajuda a melhorar o cuidado. 💕"</p>
      <p className="text-[9px] text-muted-foreground mt-1.5 font-heading font-semibold">— Tutores avaliam no app</p>
    </div>
    <div className="flex items-center justify-between text-[9px] text-muted-foreground bg-background rounded-xl p-2 border border-border">
      <span>Média geral</span>
      <span className="font-heading font-bold text-foreground flex items-center gap-1"><Star className="w-3 h-3 text-yellow-400 fill-yellow-400" /> 4.9 (23 avaliações)</span>
    </div>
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
        <p className="text-[10px] text-muted-foreground">Seu pet • Visitas acumuladas</p>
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
        <p className="font-heading font-bold text-foreground text-xs">Dashboard — Seu pet</p>
        <p className="text-[10px] text-muted-foreground">Atualizado em tempo real</p>
      </div>
      <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
    </div>
    <div className="bg-blue-50 rounded-xl p-2 border border-blue-200 flex items-center gap-2">
      <span className="text-sm">🚗</span>
      <p className="text-[10px] font-heading font-bold text-blue-800">A pet sitter está a caminho!</p>
    </div>
    <div className="grid grid-cols-2 gap-2">
      {[
        { label: "Peso", value: "12.5 kg", trend: "↗ +0.3", icon: "⚖️" },
        { label: "Humor", value: "Feliz", trend: "Estável", icon: "😊" },
        { label: "Visitas", value: "7", trend: "Este mês: 3", icon: "📅" },
        { label: "Vacinas", value: "3/5 ok", trend: "2 alertas", icon: "💉" },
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
  chat: ChatMockup,
  vaccines: VaccineMockup,
  rating: RatingMockup,
  loyalty: LoyaltyMockup,
  dashboard: DashboardMockup,
};

const TechShowcaseSection = () => {
  const { settings, whatsappLinkWithMessage } = useSitterSettings();
  const tabs = useMemo(() => getTabs(settings.sitterName), [settings.sitterName]);
  const [activeTab, setActiveTab] = useState("card");
  const ActiveMockup = mockups[activeTab];
  const activeData = tabs.find((t) => t.id === activeTab)!;

  return (
    <section id="tecnologia" className="section-padding bg-foreground text-primary-foreground">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <span className="text-xs font-heading font-bold tracking-widest uppercase text-primary-foreground/50 mb-2 block">
            Exclusivo {settings.brandName}
          </span>
          <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
            Tecnologia a Serviço do{" "}
            <span className="text-secondary">Cuidado</span>
          </h2>
          <p className="text-primary-foreground/60 font-body max-w-xl mx-auto text-sm">
            Cada pet atendido pela {settings.sitterName} ganha acesso a um ecossistema digital completo.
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
                  className={`w-full text-left rounded-2xl p-4 transition-all duration-200 flex items-start gap-4 group ${
                    isActive
                      ? "bg-white/15 border border-white/25 shadow-inner"
                      : "hover:bg-white/5 border border-transparent hover:border-white/10"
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
            href={whatsappLinkWithMessage("Quero saber mais sobre o acompanhamento digital do meu pet")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-secondary text-secondary-foreground font-heading font-bold text-sm hover:scale-[1.03] hover:shadow-glow transition-all duration-300 shadow-soft-lg"
          >
            💬 Quero esse cuidado para meu pet
          </a>
        </div>
      </div>
    </section>
  );
};

export default TechShowcaseSection;
