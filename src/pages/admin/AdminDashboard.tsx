import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PawPrint, AlertTriangle, CalendarDays, Activity, Plus, ShieldCheck } from "lucide-react";
import { dashboardService } from "@/services/supabaseService";

const samplePet = {
  name: "Luna",
  species: "Cachorro",
  breed: "Golden Retriever",
  age: 3,
  status: "estável",
  photo_url: null,
  tags: ["Castrada", "Vacinada", "Sociável"],
  lastVisit: {
    date: new Date().toISOString(),
    food_status: "Comeu bem",
    water_status: "Hidratada",
    behavior_status: "Calma",
    medication_given: false,
  },
};

const statusLabels: Record<string, { label: string; color: string }> = {
  "estável": { label: "Estável", color: "bg-green-100 text-green-800" },
  "monitoramento": { label: "Em monitoramento", color: "bg-yellow-100 text-yellow-800" },
  "atenção": { label: "Atenção", color: "bg-red-100 text-red-800" },
};

const AdminDashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.stats()
      .then(setStats)
      .catch(() => setStats({ total_pets: 0, active_pets: 0, medication_alerts: 0, upcoming_visits: 0 }))
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: "Total Pets", value: stats?.total_pets ?? 0, icon: PawPrint, color: "bg-sage-soft" },
    { label: "Pets Ativos", value: stats?.active_pets ?? 0, icon: Activity, color: "bg-lavender-soft" },
    { label: "Alertas Medicação", value: stats?.medication_alerts ?? 0, icon: AlertTriangle, color: "bg-rose-soft" },
    { label: "Próximas Visitas", value: stats?.upcoming_visits ?? 0, icon: CalendarDays, color: "bg-blue-gray-soft" },
  ];

  const status = statusLabels[samplePet.status];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Visão geral da gestão de pets</p>
        </div>
        <Link
          to="/admin/pets/new"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-heading font-bold text-sm hover:scale-105 transition-transform"
        >
          <Plus className="w-4 h-4" />
          Novo Pet
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-card rounded-2xl p-6 animate-pulse h-28" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="bg-card rounded-2xl p-5 shadow-sm">
                <div className={`w-10 h-10 rounded-xl ${card.color} flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5 text-foreground" />
                </div>
                <p className="text-2xl font-heading font-bold text-foreground">{card.value}</p>
                <p className="text-xs text-muted-foreground font-heading font-semibold mt-1">{card.label}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Exemplo de Cartão do Pet */}
      <div>
        <h2 className="text-lg font-heading font-bold text-foreground mb-1">Exemplo de Cartão do Pet</h2>
        <p className="text-xs text-muted-foreground mb-4">Assim ficará o cartão público de cada pet cadastrado</p>
        
        <div className="max-w-sm mx-auto">
          <div className="bg-card rounded-3xl shadow-lg overflow-hidden border border-border">
            <div className="h-44 bg-sage-soft relative flex items-center justify-center">
              <span className="text-7xl">🐕</span>
              <div className="absolute bottom-3 right-3">
                <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${status.color} shadow-sm`}>
                  {status.label}
                </span>
              </div>
            </div>

            <div className="p-5 space-y-3">
              <div className="text-center">
                <h3 className="text-xl font-heading font-bold text-foreground">{samplePet.name}</h3>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {samplePet.species} • {samplePet.breed} • {samplePet.age} anos
                </p>
              </div>

              <div className="flex justify-center gap-2 flex-wrap">
                {samplePet.tags.map((tag) => (
                  <span key={tag} className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-muted text-muted-foreground">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="bg-background rounded-xl p-3 border border-border">
                <p className="text-[10px] font-heading font-semibold text-muted-foreground mb-1">Última visita</p>
                <p className="text-xs font-heading font-bold text-foreground">
                  {new Date(samplePet.lastVisit.date).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}
                </p>
                <div className="grid grid-cols-2 gap-1 mt-2 text-[10px] text-muted-foreground">
                  <span>🍽️ {samplePet.lastVisit.food_status}</span>
                  <span>💧 {samplePet.lastVisit.water_status}</span>
                  <span>🧠 {samplePet.lastVisit.behavior_status}</span>
                  <span>💊 N/A</span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 pt-2 border-t border-border">
                <ShieldCheck className="w-4 h-4 text-primary" />
                <span className="text-xs font-heading font-bold text-primary">Gigi Care</span>
                <span className="text-[10px] text-muted-foreground">• Cuidado com base veterinária</span>
              </div>
            </div>
          </div>

          <p className="text-center text-[10px] text-muted-foreground mt-3 italic">
            ⬆️ Prévia ilustrativa — cadastre um pet real para gerar o cartão com QR Code
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
