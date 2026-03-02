import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { PawPrint, LogOut, TrendingUp, Clock, Pill, Heart, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const statusColors: Record<string, string> = {
  "estável": "bg-green-100 text-green-800",
  "monitoramento": "bg-yellow-100 text-yellow-800",
  "atenção": "bg-red-100 text-red-800",
};

const TutorDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [pets, setPets] = useState<any[]>([]);
  const [visits, setVisits] = useState<Record<string, any[]>>({});
  const [weights, setWeights] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.email) return;

    const fetchData = async () => {
      // Get pets linked to this tutor's email
      const { data: petsData } = await supabase
        .from("pets")
        .select("*")
        .eq("tutor_email", user.email)
        .order("name");

      if (!petsData || petsData.length === 0) {
        setPets([]);
        setLoading(false);
        return;
      }

      setPets(petsData);
      const petIds = petsData.map((p) => p.id);

      // Fetch visits and weights for all pets
      const [visitsRes, weightsRes] = await Promise.all([
        supabase.from("visits").select("*").in("pet_id", petIds).order("date", { ascending: false }).limit(50),
        supabase.from("weight_history").select("*").in("pet_id", petIds).order("recorded_at", { ascending: true }),
      ]);

      // Group by pet
      const groupedVisits: Record<string, any[]> = {};
      const groupedWeights: Record<string, any[]> = {};

      visitsRes.data?.forEach((v) => {
        if (!groupedVisits[v.pet_id]) groupedVisits[v.pet_id] = [];
        groupedVisits[v.pet_id].push(v);
      });

      weightsRes.data?.forEach((w) => {
        if (!groupedWeights[w.pet_id]) groupedWeights[w.pet_id] = [];
        groupedWeights[w.pet_id].push({
          date: new Date(w.recorded_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }),
          peso: Number(w.weight),
        });
      });

      setVisits(groupedVisits);
      setWeights(groupedWeights);
      setLoading(false);
    };

    fetchData();
  }, [user?.email]);

  const handleLogout = async () => {
    await logout();
    navigate("/tutor/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <PawPrint className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="font-heading font-bold text-foreground text-lg">Meus Pets</h1>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2 text-muted-foreground">
            <LogOut className="w-4 h-4" /> Sair
          </Button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {pets.length === 0 ? (
          <div className="bg-card rounded-2xl p-8 text-center shadow-sm">
            <span className="text-5xl mb-4 block">🐾</span>
            <p className="font-heading font-bold text-foreground text-lg">Nenhum pet vinculado</p>
            <p className="text-sm text-muted-foreground mt-2">
              Seu e-mail ainda não está vinculado a nenhum pet. Peça à pet sitter para cadastrar seu e-mail no perfil do pet.
            </p>
          </div>
        ) : (
          pets.map((pet) => {
            const petVisits = visits[pet.id] || [];
            const petWeights = weights[pet.id] || [];
            const status = statusColors[pet.status] || "bg-muted text-muted-foreground";

            return (
              <div key={pet.id} className="bg-card rounded-2xl shadow-sm overflow-hidden">
                {/* Pet Header */}
                <div className="h-48 bg-muted relative">
                  {pet.photo_url ? (
                    <img src={pet.photo_url} alt={pet.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl">🐾</div>
                  )}
                  <div className="absolute bottom-3 right-3">
                    <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${status} shadow-sm`}>
                      {pet.status}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <div>
                    <h2 className="text-xl font-heading font-bold text-foreground">{pet.name}</h2>
                    <p className="text-sm text-muted-foreground">
                      {pet.species} • {pet.breed || "Sem raça"} • {pet.age} {pet.age === 1 ? "ano" : "anos"}
                      {pet.weight ? ` • ${pet.weight}kg` : ""}
                    </p>
                  </div>

                  {/* Health Info */}
                  <div className="grid grid-cols-1 gap-2">
                    {pet.medications && (
                      <div className="bg-background rounded-xl p-3 border border-border flex items-start gap-2">
                        <Pill className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-xs font-heading font-semibold text-muted-foreground">Medicações</p>
                          <p className="text-sm text-foreground">{pet.medications}</p>
                        </div>
                      </div>
                    )}
                    {pet.allergies && (
                      <div className="bg-background rounded-xl p-3 border border-border flex items-start gap-2">
                        <Heart className="w-4 h-4 text-destructive mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-xs font-heading font-semibold text-muted-foreground">Alergias</p>
                          <p className="text-sm text-foreground">{pet.allergies}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Weight Chart */}
                  {petWeights.length > 1 && (
                    <div className="bg-background rounded-xl p-4 border border-border">
                      <div className="flex items-center gap-2 mb-3">
                        <TrendingUp className="w-4 h-4 text-primary" />
                        <p className="text-xs font-heading font-semibold text-muted-foreground">Evolução de Peso</p>
                      </div>
                      <ResponsiveContainer width="100%" height={120}>
                        <LineChart data={petWeights}>
                          <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                          <YAxis tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" width={30} />
                          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                          <Line type="monotone" dataKey="peso" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3, fill: "hsl(var(--primary))" }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* Recent Visits */}
                  {petVisits.length > 0 && (
                    <div className="bg-background rounded-xl p-4 border border-border">
                      <div className="flex items-center gap-2 mb-3">
                        <Clock className="w-4 h-4 text-primary" />
                        <p className="text-xs font-heading font-semibold text-muted-foreground">
                          Últimas Visitas ({petVisits.length})
                        </p>
                      </div>
                      <div className="space-y-3">
                        {petVisits.slice(0, 5).map((visit, i) => (
                          <div key={visit.id} className={i > 0 ? "border-t border-border pt-3" : ""}>
                            <p className="text-sm font-heading font-bold text-foreground">
                              {new Date(visit.date).toLocaleDateString("pt-BR", {
                                day: "2-digit",
                                month: "long",
                                year: "numeric",
                              })}
                              <span className="text-xs font-normal text-muted-foreground ml-2">{visit.duration}min</span>
                            </p>
                            <div className="grid grid-cols-2 gap-1 mt-1.5 text-xs text-muted-foreground">
                              <span>🍽️ {visit.food_status}</span>
                              <span>💧 {visit.water_status}</span>
                              <span>🧠 {visit.behavior_status}</span>
                              <span>💊 {visit.medication_given ? "Administrada" : "N/A"}</span>
                            </div>
                            {visit.notes && (
                              <p className="text-xs text-muted-foreground mt-1 italic">"{visit.notes}"</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="px-5 py-3 border-t border-border flex items-center justify-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  <span className="text-xs font-heading font-bold text-primary">Gigi Care</span>
                  <span className="text-[10px] text-muted-foreground">• Cuidado com base veterinária</span>
                </div>
              </div>
            );
          })
        )}
      </main>
    </div>
  );
};

export default TutorDashboard;
