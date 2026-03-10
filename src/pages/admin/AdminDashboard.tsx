import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PawPrint, AlertTriangle, CalendarDays, Activity, Plus, ExternalLink, Copy, Check, Clock, MessageCircle, Camera, Crown, Wallet, TrendingUp } from "lucide-react";
import { dashboardService, petsService } from "@/services/supabaseService";
import { supabase } from "@/integrations/supabase/client";
import { usePetsitter } from "@/contexts/PetsitterContext";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { isNativeApp } from "@/utils/platform";
import { canUseLoyaltyProgram } from "@/utils/planAccess";
import { formatPlanPriceBRL, formatPriceBRL } from "@/utils/formatPrice";
import { getPayoutsByPetsitter } from "@/services/paymentService";
import LoyaltyWidget from "@/components/admin/LoyaltyWidget";

const statusColors: Record<string, string> = {
  "estável": "bg-green-100 text-green-800",
  "monitoramento": "bg-yellow-100 text-yellow-800",
  "atenção": "bg-red-100 text-red-800",
};

const AdminDashboard = () => {
  const { petsitter, petsitterId } = usePetsitter();
  const [stats, setStats] = useState<any>(null);
  const [pets, setPets] = useState<any[]>([]);
  const [recentVisits, setRecentVisits] = useState<any[]>([]);
  const [upcomingBookings, setUpcomingBookings] = useState<any[]>([]);
  const [weightData, setWeightData] = useState<any[]>([]);
  const [recentMessages, setRecentMessages] = useState<any[]>([]);
  const [recentPhotos, setRecentPhotos] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    const fetches: Promise<any>[] = [
      dashboardService.stats(),
      petsService.list(),
      supabase.from("visits").select("*, pets(name, photo_url)").order("date", { ascending: false }).limit(8),
      supabase.from("weight_history").select("*, pets(name)").order("recorded_at", { ascending: true }).limit(50),
      supabase.from("messages").select("*, pets(name, photo_url)").eq("deleted", false).order("created_at", { ascending: false }).limit(20),
      supabase.from("visit_photos").select("*, pets(name, photo_url)").order("created_at", { ascending: false }).limit(8),
    ];
    if (petsitterId) {
      fetches.push(
        supabase
          .from("bookings")
          .select("*, pets(name, photo_url)")
          .eq("petsitter_id", petsitterId)
          .in("status", ["pending", "confirmed"])
          .gte("date", today)
          .order("date", { ascending: true })
          .order("time", { ascending: true })
          .limit(5)
      );
      fetches.push(getPayoutsByPetsitter(petsitterId));
    }
    Promise.all(fetches)
      .then((results) => {
        const [statsData, petsData, visitsRes, weightRes, messagesRes, photosRes] = results;
        setStats(statsData);
        setPets(petsData);
        if (visitsRes?.data) setRecentVisits(visitsRes.data);
        if (results[6]?.data) setUpcomingBookings(results[6].data);
        if (messagesRes?.data) setRecentMessages(messagesRes.data);
        if (photosRes?.data) setRecentPhotos(photosRes.data);
        setPayouts(Array.isArray(results[results.length - 1]) ? results[results.length - 1] : []);
        if (weightRes?.data) {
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
  }, [petsitterId]);

  const handleCopyLink = (petId: string) => {
    const url = `${window.location.origin}/pet/${petId}`;
    navigator.clipboard.writeText(url);
    setCopiedId(petId);
    toast({ title: "Link copiado!", description: "Envie ao tutor via WhatsApp ou e-mail." });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const today = new Date().toISOString().slice(0, 10);
  const petsToday = upcomingBookings.filter((b: any) => b.date === today);
  const todayVisits = petsToday.length;
  const cards = [
    { label: "Visitas Hoje", value: todayVisits, icon: Clock, color: "bg-primary/10 text-primary", highlight: todayVisits > 0 },
    { label: "Total Pets", value: stats?.total_pets ?? 0, icon: PawPrint, color: "bg-sage-soft" },
    { label: "Pets Ativos", value: stats?.active_pets ?? 0, icon: Activity, color: "bg-lavender-soft" },
    { label: "Próximas Visitas", value: stats?.upcoming_visits ?? 0, icon: CalendarDays, color: "bg-blue-gray-soft" },
  ];

  const alertPets = pets.filter((p) => p.urgent_alert || p.status === "atenção" || (p.medications && p.medications.trim() !== ""));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-extrabold text-foreground tracking-tight">
            {petsitter?.name ? `Olá, ${petsitter.name.split(" ")[0]}!` : "Dashboard"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Visão geral da gestão de pets</p>
          {petsitter && (
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs text-muted-foreground">Plano:</span>
              <Badge variant="secondary" className="rounded-lg font-heading font-semibold">
                {petsitter?.plans?.name || petsitter?.plan || "Silver"}
                {petsitter?.plans?.monthly_price != null && (
                  <span className="ml-1 text-muted-foreground font-normal">
                    ({formatPlanPriceBRL(petsitter.plans.monthly_price)})
                  </span>
                )}
              </Badge>
              <Link
                to="/admin/plans"
                className="text-xs text-primary font-heading font-semibold hover:underline flex items-center gap-1"
              >
                <Crown className="w-3.5 h-3.5" /> Gerenciar plano
              </Link>
            </div>
          )}
        </div>
        <Link
          to="/admin/pets/new"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-heading font-bold text-sm hover:scale-[1.02] hover:shadow-glow-sm transition-all duration-200 self-start shadow-soft"
        >
          <Plus className="w-4 h-4" /> Novo Pet
        </Link>
      </div>

      {/* Loyalty Widget (Gold/Black) */}
      {petsitterId && canUseLoyaltyProgram(petsitter?.plans || null) && <LoyaltyWidget />}

      {/* Earnings */}
      {petsitterId && (
        <div className="bg-card rounded-2xl p-5 shadow-soft border border-border/50">
          <h2 className="text-base font-heading font-bold text-foreground mb-4 flex items-center gap-2">
            <Wallet className="w-5 h-5 text-primary" />
            Ganhos
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-primary/5 rounded-xl p-4 border border-primary/20">
              <p className="text-xs text-muted-foreground font-heading font-semibold">Total recebido</p>
              <p className="text-xl font-heading font-bold text-foreground mt-1">
                {formatPriceBRL(payouts.filter((p: any) => p.status === "paid").reduce((s: number, p: any) => s + Number(p.amount || 0), 0))}
              </p>
            </div>
            <div className="bg-amber-50 dark:bg-amber-950/20 rounded-xl p-4 border border-amber-200/50 dark:border-amber-800/30">
              <p className="text-xs text-muted-foreground font-heading font-semibold">Pendentes</p>
              <p className="text-xl font-heading font-bold text-foreground mt-1">
                {formatPriceBRL(payouts.filter((p: any) => p.status === "pending" || p.status === "processing").reduce((s: number, p: any) => s + Number(p.amount || 0), 0))}
              </p>
            </div>
            <div className="bg-green-50 dark:bg-green-950/20 rounded-xl p-4 border border-green-200/50 dark:border-green-800/30">
              <p className="text-xs text-muted-foreground font-heading font-semibold">Pagos</p>
              <p className="text-xl font-heading font-bold text-foreground mt-1">
                {formatPriceBRL(payouts.filter((p: any) => p.status === "paid").reduce((s: number, p: any) => s + Number(p.amount || 0), 0))}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-card rounded-2xl p-5 shadow-soft border border-border/50 h-28 flex flex-col gap-2">
              <div className="w-12 h-12 rounded-2xl bg-muted animate-pulse" />
              <div className="h-7 w-16 rounded bg-muted animate-pulse" />
              <div className="h-4 w-20 rounded bg-muted animate-pulse" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cards.map((card) => {
            const Icon = card.icon;
            const highlight = (card as any).highlight;
            return (
              <div
                key={card.label}
                className={`bg-card rounded-2xl p-5 shadow-soft border transition-shadow ${
                  highlight ? "border-primary/50 shadow-primary/5 hover:shadow-soft-lg ring-1 ring-primary/20" : "border-border/50 hover:shadow-soft-lg"
                }`}
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 ${card.color}`}>
                  <Icon className={`w-5 h-5 ${highlight ? "text-primary" : "text-foreground"}`} />
                </div>
                <p className={`text-2xl font-heading font-bold ${highlight ? "text-primary" : "text-foreground"}`}>{card.value}</p>
                <p className="text-xs text-muted-foreground font-heading font-semibold mt-1">{card.label}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Alerts */}
      {!loading && alertPets.length > 0 && (
        <div className="bg-destructive/5 border border-destructive/20 rounded-2xl p-5 shadow-soft">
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

      {/* Pets de hoje + Próximos agendamentos (mobile-first) */}
      <div className="flex flex-col gap-4">
        <div className="bg-card rounded-2xl p-5 shadow-soft border border-border/50">
          <h2 className="text-base font-heading font-bold text-foreground mb-3 flex items-center gap-2">
            🐶 Pets de hoje
          </h2>
          {petsToday.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma visita marcada para hoje</p>
          ) : (
            <div className="space-y-2">
              {petsToday.map((b: any) => (
                <Link key={b.id} to={`/admin/pets/${b.pet_id}`} className="flex items-center gap-3 p-3 rounded-xl bg-background/50 min-h-[44px] touch-manipulation">
                  <div className="w-10 h-10 rounded-lg bg-sage-soft overflow-hidden flex-shrink-0">
                    {b.pets?.photo_url ? <img src={b.pets.photo_url} alt="" className="w-full h-full object-cover" /> : <span className="flex items-center justify-center h-full text-lg">🐾</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-heading font-bold text-foreground">{b.pets?.name || "Pet"}</p>
                    <p className="text-xs text-muted-foreground">{b.time || "Horário a definir"}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="bg-card rounded-2xl p-5 shadow-soft border border-border/50">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-heading font-bold text-foreground flex items-center gap-2">
              📅 Próximos agendamentos
            </h2>
            <Link to="/admin/agendamentos" className="text-xs text-primary font-heading font-semibold">Ver todos</Link>
          </div>
          {upcomingBookings.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum agendamento pendente</p>
          ) : (
            <div className="space-y-2">
              {upcomingBookings.map((b: any) => (
                <Link key={b.id} to="/admin/agendamentos" className="flex items-center gap-3 p-3 rounded-xl bg-background/50 min-h-[44px] touch-manipulation">
                  <div className="w-10 h-10 rounded-lg bg-sage-soft overflow-hidden flex-shrink-0">
                    {b.pets?.photo_url ? <img src={b.pets.photo_url} alt="" className="w-full h-full object-cover" /> : <span className="flex items-center justify-center h-full text-lg">🐾</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-heading font-bold text-foreground">{b.pets?.name || "Pet"}</p>
                    <p className="text-xs text-muted-foreground">{new Date(b.date).toLocaleDateString("pt-BR")} às {b.time || "—"}</p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${b.status === "confirmed" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>{b.status === "confirmed" ? "Confirmado" : "Pendente"}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Mensagens recentes */}
        <div className="bg-card rounded-2xl p-5 shadow-soft border border-border/50">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-heading font-bold text-foreground flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-primary" /> Mensagens recentes
            </h2>
            <Link to="/admin/messages" className="text-xs text-primary font-heading font-semibold">Ver todas</Link>
          </div>
          {recentMessages.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma conversa recente</p>
          ) : (
            <div className="space-y-2">
              {(() => {
                const byPet = new Map<string, any>();
                recentMessages.forEach((m: any) => {
                  if (!byPet.has(m.pet_id)) byPet.set(m.pet_id, m);
                });
                return Array.from(byPet.values()).slice(0, 5).map((m: any) => (
                  <Link key={m.id} to={`/admin/pets/${m.pet_id}`} className="flex items-center gap-3 p-3 rounded-xl bg-background/50 min-h-[44px] touch-manipulation">
                    <div className="w-10 h-10 rounded-lg bg-sage-soft overflow-hidden flex-shrink-0">
                      {m.pets?.photo_url ? <img src={m.pets.photo_url} alt="" className="w-full h-full object-cover" /> : <span className="flex items-center justify-center h-full text-lg">🐾</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-heading font-bold text-foreground truncate">{m.pets?.name || "Pet"}</p>
                      <p className="text-xs text-muted-foreground truncate">{m.content}</p>
                    </div>
                  </Link>
                ));
              })()}
            </div>
          )}
        </div>

        {/* Últimas fotos enviadas */}
        <div className="bg-card rounded-2xl p-5 shadow-soft border border-border/50">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-heading font-bold text-foreground flex items-center gap-2">
              <Camera className="w-4 h-4 text-primary" /> Últimas fotos enviadas
            </h2>
          </div>
          {recentPhotos.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma foto de visita ainda</p>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {recentPhotos.slice(0, 8).map((p: any) => (
                <Link key={p.id} to={`/admin/pets/${p.pet_id}`} className="aspect-square rounded-xl overflow-hidden border border-border">
                  <img src={p.photo_url} alt="" className="w-full h-full object-cover" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Visits Timeline */}
        <div className="bg-card rounded-2xl p-6 shadow-soft border border-border/50">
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
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-card rounded-2xl p-5 shadow-soft border border-border/50">
                <div className="flex gap-3">
                  <div className="w-14 h-14 rounded-xl bg-muted animate-pulse shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
                    <div className="h-3 w-1/2 rounded bg-muted animate-pulse" />
                    <div className="h-5 w-16 rounded-full bg-muted animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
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
              <div key={pet.id} className="bg-card rounded-2xl p-5 shadow-soft hover:shadow-card-hover transition-all duration-300 border border-border/50">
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
