import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PawPrint, AlertTriangle, CalendarDays, Activity, Plus, ExternalLink, Share2, Copy, Check, Clock } from "lucide-react";
import { dashboardService, petsService } from "@/services/supabaseService";
import { supabase } from "@/integrations/supabase/client";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const statusColors: Record<string, string> = {
  "estável": "bg-green-100 text-green-800",
  "monitoramento": "bg-yellow-100 text-yellow-800",
  "atenção": "bg-red-100 text-red-800",
};

const AdminDashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [pets, setPets] = useState<any[]>([]);
  const [recentVisits, setRecentVisits] = useState<any[]>([]);
  const [weightData, setWeightData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    Promise.all([
      dashboardService.stats(),
      petsService.list(),
      supabase.from("visits").select("*, pets(name, photo_url)").order("date", { ascending: false }).limit(8),
      supabase.from("weight_history").select("*, pets(name)").order("recorded_at", { ascending: true }).limit(50),
    ])
      .then(([statsData, petsData, visitsRes, weightRes]) => {
        setStats(statsData);
        setPets(petsData);
        if (visitsRes.data) setRecentVisits(visitsRes.data);
        if (weightRes.data) {
          // Group by pet for chart
          const grouped: Record<string, any[]> = {};
          weightRes.data.forEach((w: any) => {
            const name = w.pets?.name || "Pet";
            if (!grouped[name]) grouped[name] = [];
            grouped[name].push({
              date: new Date(w.recorded_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }),
              peso: Number(w.weight),
            });
          });
          setWeightData(Object.entries(grouped).map(([name, data]) => ({ name, data })));
        }
      })
      .catch(() => {
        setStats({ total_pets: 0, active_pets: 0, medication_alerts: 0, upcoming_visits: 0 });
        setPets([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleCopyLink = (petId: string) => {
    const url = `${window.location.origin}/pet/${petId}`;
    navigator.clipboard.writeText(url);
    setCopiedId(petId);
    toast({ title: "Link copiado!", description: "Envie ao tutor via WhatsApp ou e-mail." });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const cards = [
    { label: "Total Pets", value: stats?.total_pets ?? 0, icon: PawPrint, color: "bg-sage-soft" },
    { label: "Pets Ativos", value: stats?.active_pets ?? 0, icon: Activity, color: "bg-lavender-soft" },
    { label: "Alertas Medicação", value: stats?.medication_alerts ?? 0, icon: AlertTriangle, color: "bg-rose-soft" },
    { label: "Próximas Visitas", value: stats?.upcoming_visits ?? 0, icon: CalendarDays, color: "bg-blue-gray-soft" },
  ];

  const alertPets = pets.filter((p) => p.urgent_alert || p.status === "atenção" || (p.medications && p.medications.trim() !== ""));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Visão geral da gestão de pets</p>
        </div>
        <Link
          to="/admin/pets/new"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-heading font-bold text-sm hover:scale-105 transition-transform"
        >
          <Plus className="w-4 h-4" /> Novo Pet
        </Link>
      </div>

      {/* Stats Cards */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="bg-card rounded-2xl p-6 animate-pulse h-28" />)}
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

      {/* Alerts */}
      {!loading && alertPets.length > 0 && (
        <div className="bg-destructive/5 border border-destructive/20 rounded-2xl p-5">
          <h2 className="text-sm font-heading font-bold text-destructive mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Alertas e Lembretes
          </h2>
          <div className="space-y-2">
            {alertPets.map((pet) => (
              <Link key={pet.id} to={`/admin/pets/${pet.id}`} className="flex items-center gap-3 bg-card rounded-xl p-3 hover:shadow-sm transition-shadow">
                <div className="w-8 h-8 rounded-lg bg-sage-soft overflow-hidden flex-shrink-0">
                  {pet.photo_url ? <img src={pet.photo_url} alt={pet.name} className="w-full h-full object-cover" /> : <span className="flex items-center justify-center h-full text-sm">🐾</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-heading font-bold text-foreground truncate">{pet.name}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {pet.urgent_alert || (pet.status === "atenção" ? "Status: Atenção" : `Medicação: ${pet.medications}`)}
                  </p>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColors[pet.status] || "bg-muted text-muted-foreground"}`}>{pet.status}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Visits Timeline */}
        <div className="bg-card rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-heading font-bold text-foreground mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" /> Visitas Recentes
          </h2>
          {recentVisits.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">Nenhuma visita registrada</p>
          ) : (
            <div className="space-y-0">
              {recentVisits.map((visit, i) => (
                <div key={visit.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-primary mt-1.5" />
                    {i < recentVisits.length - 1 && <div className="w-px flex-1 bg-border" />}
                  </div>
                  <div className={`flex-1 pb-4 ${i < recentVisits.length - 1 ? "" : ""}`}>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-heading font-bold text-foreground">{(visit as any).pets?.name || "Pet"}</p>
                      <span className="text-[10px] text-muted-foreground">{new Date(visit.date).toLocaleDateString("pt-BR")}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-1 text-[11px] text-muted-foreground">
                      <span>🍽️ {visit.food_status}</span>
                      <span>💧 {visit.water_status}</span>
                      <span>🧠 {visit.behavior_status}</span>
                      <span>💊 {visit.medication_given ? "✅" : "—"}</span>
                    </div>
                    {visit.notes && <p className="text-xs text-muted-foreground mt-1 italic truncate">"{visit.notes}"</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Weight Chart */}
        <div className="bg-card rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-heading font-bold text-foreground mb-4 flex items-center gap-2">
            📊 Evolução de Peso
          </h2>
          {weightData.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">Sem registros de peso ainda</p>
          ) : (
            <div className="space-y-4">
              {weightData.map((pet) => (
                <div key={pet.name}>
                  <p className="text-xs font-heading font-semibold text-muted-foreground mb-2">{pet.name}</p>
                  <ResponsiveContainer width="100%" height={100}>
                    <LineChart data={pet.data}>
                      <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                      <YAxis tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" width={30} />
                      <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                      <Line type="monotone" dataKey="peso" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Pet List with Share Button */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-heading font-bold text-foreground">Meus Pets</h2>
          <Link to="/admin/pets" className="text-sm text-primary font-heading font-semibold hover:underline">Ver todos →</Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => <div key={i} className="bg-card rounded-2xl p-6 animate-pulse h-40" />)}
          </div>
        ) : pets.length === 0 ? (
          <div className="bg-card rounded-2xl p-8 text-center shadow-sm">
            <span className="text-4xl mb-3 block">🐾</span>
            <p className="text-muted-foreground text-sm">Nenhum pet cadastrado ainda.</p>
            <Link to="/admin/pets/new" className="text-primary font-heading font-bold text-sm hover:underline mt-2 inline-block">Cadastrar primeiro pet →</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pets.map((pet) => (
              <div key={pet.id} className="bg-card rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                <Link to={`/admin/pets/${pet.id}`} className="flex items-start gap-3">
                  <div className="w-14 h-14 rounded-xl bg-sage-soft overflow-hidden flex-shrink-0">
                    {pet.photo_url ? <img src={pet.photo_url} alt={pet.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl">🐾</div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-heading font-bold text-foreground truncate">{pet.name}</h3>
                    <p className="text-xs text-muted-foreground">{pet.species} • {pet.breed || "Sem raça"}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColors[pet.status] || "bg-muted text-muted-foreground"}`}>{pet.status}</span>
                      {pet.urgent_alert && <AlertTriangle className="w-3.5 h-3.5 text-destructive" />}
                    </div>
                  </div>
                </Link>
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl text-xs flex-1 gap-1.5"
                    onClick={() => handleCopyLink(pet.id)}
                  >
                    {copiedId === pet.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedId === pet.id ? "Copiado!" : "Copiar link"}
                  </Button>
                  <Link
                    to={`/pet/${pet.id}`}
                    target="_blank"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Button variant="outline" size="sm" className="rounded-xl text-xs gap-1.5">
                      <ExternalLink className="w-3.5 h-3.5" /> Ver cartão
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
