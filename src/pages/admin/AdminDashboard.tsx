import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PawPrint, AlertTriangle, CalendarDays, Activity, Plus } from "lucide-react";
import { dashboardApi } from "@/services/api";
import type { DashboardStats } from "@/types/pet";

const AdminDashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.stats()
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
    </div>
  );
};

export default AdminDashboard;
