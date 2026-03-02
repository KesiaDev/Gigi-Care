import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PawPrint, AlertTriangle, CalendarDays, Activity, Plus, ExternalLink } from "lucide-react";
import { dashboardService, petsService } from "@/services/supabaseService";

const statusColors: Record<string, string> = {
  "estável": "bg-green-100 text-green-800",
  "monitoramento": "bg-yellow-100 text-yellow-800",
  "atenção": "bg-red-100 text-red-800",
};

const AdminDashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [pets, setPets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([dashboardService.stats(), petsService.list()])
      .then(([statsData, petsData]) => {
        setStats(statsData);
        setPets(petsData);
      })
      .catch(() => {
        setStats({ total_pets: 0, active_pets: 0, medication_alerts: 0, upcoming_visits: 0 });
        setPets([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: "Total Pets", value: stats?.total_pets ?? 0, icon: PawPrint, color: "bg-sage-soft" },
    { label: "Pets Ativos", value: stats?.active_pets ?? 0, icon: Activity, color: "bg-lavender-soft" },
    { label: "Alertas Medicação", value: stats?.medication_alerts ?? 0, icon: AlertTriangle, color: "bg-rose-soft" },
    { label: "Próximas Visitas", value: stats?.upcoming_visits ?? 0, icon: CalendarDays, color: "bg-blue-gray-soft" },
  ];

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

      {/* Lista de Pets Reais */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-heading font-bold text-foreground">Meus Pets</h2>
          <Link to="/admin/pets" className="text-sm text-primary font-heading font-semibold hover:underline">
            Ver todos →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-card rounded-2xl p-6 animate-pulse h-40" />
            ))}
          </div>
        ) : pets.length === 0 ? (
          <div className="bg-card rounded-2xl p-8 text-center shadow-sm">
            <span className="text-4xl mb-3 block">🐾</span>
            <p className="text-muted-foreground text-sm">Nenhum pet cadastrado ainda.</p>
            <Link to="/admin/pets/new" className="text-primary font-heading font-bold text-sm hover:underline mt-2 inline-block">
              Cadastrar primeiro pet →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pets.map((pet) => (
              <Link
                key={pet.id}
                to={`/admin/pets/${pet.id}`}
                className="bg-card rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow group"
              >
                <div className="flex items-start gap-3">
                  <div className="w-14 h-14 rounded-xl bg-sage-soft overflow-hidden flex-shrink-0">
                    {pet.photo_url ? (
                      <img src={pet.photo_url} alt={pet.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">🐾</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-heading font-bold text-foreground group-hover:text-primary transition-colors truncate">{pet.name}</h3>
                    <p className="text-xs text-muted-foreground">{pet.species} • {pet.breed || "Sem raça"}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColors[pet.status] || "bg-muted text-muted-foreground"}`}>
                        {pet.status}
                      </span>
                      {pet.urgent_alert && (
                        <AlertTriangle className="w-3.5 h-3.5 text-destructive" />
                      )}
                    </div>
                  </div>
                  <Link
                    to={`/pet/${pet.id}`}
                    target="_blank"
                    onClick={(e) => e.stopPropagation()}
                    className="text-muted-foreground hover:text-primary transition-colors mt-1"
                    title="Ver cartão público"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
