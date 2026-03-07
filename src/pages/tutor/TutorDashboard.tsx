import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { notificationsService } from "@/services/supabaseService";
import { requestPushPermission, showLocalNotification } from "@/services/notificationService";
import { useChatSound } from "@/hooks/useChatSound";
import { PawPrint, LogOut, TrendingUp, Clock, Pill, Heart, ShieldCheck, Bell, MapPin, CheckCircle2, Navigation, Syringe, AlertTriangle, Camera, QrCode, Gift, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import PetChat from "@/components/chat/PetChat";
import VisitRating from "@/components/tutor/VisitRating";

const statusColors: Record<string, string> = {
  "estável": "bg-green-100 text-green-800",
  "monitoramento": "bg-yellow-100 text-yellow-800",
  "atenção": "bg-red-100 text-red-800",
};

const liveStatusConfig: Record<string, { label: string; icon: any; color: string }> = {
  "a_caminho": { label: "A pet sitter está a caminho! 🚗", icon: Navigation, color: "bg-blue-100 text-blue-800 border-blue-200" },
  "chegou": { label: "A pet sitter chegou! ✅", icon: CheckCircle2, color: "bg-green-100 text-green-800 border-green-200" },
};

const LOYALTY_TOTAL = 10;

const TutorDashboard = () => {
  const { playSound } = useChatSound();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [pets, setPets] = useState<any[]>([]);
  const [visits, setVisits] = useState<Record<string, any[]>>({});
  const [weights, setWeights] = useState<Record<string, any[]>>({});
  const [vaccines, setVaccines] = useState<Record<string, any[]>>({});
  const [visitPhotos, setVisitPhotos] = useState<Record<string, any[]>>({});
  const [visitRatings, setVisitRatings] = useState<Record<string, any>>({});
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const unreadCount = notifications.filter((n: any) => !n.read).length;

  useEffect(() => {
    if (!user?.email) return;

    const fetchData = async () => {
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

      const [visitsRes, weightsRes, vaccinesRes, photosRes] = await Promise.all([
        supabase.from("visits").select("*").in("pet_id", petIds).order("date", { ascending: false }).limit(50),
        supabase.from("weight_history").select("*").in("pet_id", petIds).order("recorded_at", { ascending: true }),
        supabase.from("vaccines").select("*").in("pet_id", petIds).order("date_administered", { ascending: false }),
        supabase.from("visit_photos").select("*").in("pet_id", petIds).order("created_at", { ascending: false }),
      ]);

      let notifs: any[] = [];
      let ratingsRes: any = { data: [] };
      try { notifs = await notificationsService.listForTutor(); } catch {}
      try { ratingsRes = await supabase.from("visit_ratings").select("*").in("pet_id", petIds); } catch {}

      const groupedVisits: Record<string, any[]> = {};
      const groupedWeights: Record<string, any[]> = {};
      const groupedVaccines: Record<string, any[]> = {};
      const groupedPhotos: Record<string, any[]> = {};
      const ratingsMap: Record<string, any> = {};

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

      vaccinesRes.data?.forEach((v: any) => {
        if (!groupedVaccines[v.pet_id]) groupedVaccines[v.pet_id] = [];
        groupedVaccines[v.pet_id].push(v);
      });

      photosRes.data?.forEach((p: any) => {
        if (!groupedPhotos[p.visit_id]) groupedPhotos[p.visit_id] = [];
        groupedPhotos[p.visit_id].push(p);
      });

      ratingsRes.data?.forEach((r: any) => {
        ratingsMap[r.visit_id] = r;
      });

      setVisits(groupedVisits);
      setWeights(groupedWeights);
      setVaccines(groupedVaccines);
      setVisitPhotos(groupedPhotos);
      setVisitRatings(ratingsMap);
      setNotifications(notifs);
      setLoading(false);
    };

    fetchData();
    requestPushPermission();

    // Realtime: notifications
    const notifChannel = supabase
      .channel("tutor-notifications")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications" },
        (payload) => {
          const newNotif = payload.new as any;
          if (newNotif.tutor_email === user.email) {
            setNotifications((prev) => [newNotif, ...prev]);
            showLocalNotification(newNotif.title || "Nova atualização", newNotif.message || "");
            playSound();
          }
        }
      )
      .subscribe();

    // Realtime: visits (new visits + live_status updates)
    const visitsChannel = supabase
      .channel("tutor-visits")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "visits" },
        (payload) => {
          const newVisit = payload.new as any;
          // Check if this visit belongs to one of the tutor's pets
          setPets((currentPets) => {
            const petIds = currentPets.map(p => p.id);
            if (petIds.includes(newVisit.pet_id)) {
              setVisits((prev) => ({
                ...prev,
                [newVisit.pet_id]: [newVisit, ...(prev[newVisit.pet_id] || [])],
              }));
              showLocalNotification("Nova visita registrada! 📋", `Uma nova visita foi registrada para seu pet.`);
              playSound();
            }
            return currentPets;
          });
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "visits" },
        (payload) => {
          const updated = payload.new as any;
          setPets((currentPets) => {
            const petIds = currentPets.map(p => p.id);
            if (petIds.includes(updated.pet_id)) {
              setVisits((prev) => {
                const petVisits = (prev[updated.pet_id] || []).map(v =>
                  v.id === updated.id ? updated : v
                );
                return { ...prev, [updated.pet_id]: petVisits };
              });
              // Notify on live_status changes
              if (updated.live_status) {
                const statusInfo = liveStatusConfig[updated.live_status];
                if (statusInfo) {
                  showLocalNotification(statusInfo.label, "Acompanhe em tempo real no seu dashboard!");
                  playSound();
                }
              }
            }
            return currentPets;
          });
        }
      )
      .subscribe();

    // Realtime: visit photos
    const photosChannel = supabase
      .channel("tutor-photos")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "visit_photos" },
        (payload) => {
          const newPhoto = payload.new as any;
          setVisitPhotos((prev) => ({
            ...prev,
            [newPhoto.visit_id]: [newPhoto, ...(prev[newPhoto.visit_id] || [])],
          }));
          showLocalNotification("Nova foto adicionada! 📸", "A pet sitter enviou uma foto do seu pet.");
          playSound();
        }
      )
      .subscribe();

    // Realtime: vaccines
    const vaccinesChannel = supabase
      .channel("tutor-vaccines")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "vaccines" },
        (payload) => {
          const newVac = payload.new as any;
          setPets((currentPets) => {
            const petIds = currentPets.map(p => p.id);
            if (petIds.includes(newVac.pet_id)) {
              setVaccines((prev) => ({
                ...prev,
                [newVac.pet_id]: [newVac, ...(prev[newVac.pet_id] || [])],
              }));
              showLocalNotification("Vacina registrada! 💉", `Vacina "${newVac.name}" foi adicionada ao registro do seu pet.`);
              playSound();
            }
            return currentPets;
          });
        }
      )
      .subscribe();

    // Realtime: chat messages from admin (sound + push notification)
    const chatChannel = supabase
      .channel("tutor-chat-global")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const msg = payload.new as any;
          if (msg.sender_type === "admin") {
            setPets((currentPets) => {
              const petIds = currentPets.map(p => p.id);
              if (petIds.includes(msg.pet_id)) {
                playSound();
                const pet = currentPets.find(p => p.id === msg.pet_id);
                showLocalNotification(
                  `💬 Nova mensagem sobre ${pet?.name || "seu pet"}`,
                  msg.content?.substring(0, 80) || "Nova mensagem da pet sitter"
                );
              }
              return currentPets;
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(notifChannel);
      supabase.removeChannel(visitsChannel);
      supabase.removeChannel(photosChannel);
      supabase.removeChannel(vaccinesChannel);
      supabase.removeChannel(chatChannel);
    };
  }, [user?.email, playSound]);

  const handleLogout = async () => {
    await logout();
    navigate("/tutor/login");
  };

  const handleMarkAllRead = async () => {
    await notificationsService.markAllAsRead();
    setNotifications((prev) => prev.map((n: any) => ({ ...n, read: true })));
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
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative w-10 h-10 rounded-xl bg-background border border-border flex items-center justify-center hover:bg-muted transition-colors"
            >
              <Bell className="w-5 h-5 text-muted-foreground" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2 text-muted-foreground">
              <LogOut className="w-4 h-4" /> Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Notifications Panel */}
      {showNotifications && (
        <div className="max-w-2xl mx-auto px-4 pt-4">
          <div className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h2 className="font-heading font-bold text-foreground text-sm">Notificações</h2>
              {unreadCount > 0 && (
                <button onClick={handleMarkAllRead} className="text-xs text-primary font-heading font-semibold hover:underline">
                  Marcar todas como lidas
                </button>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">Nenhuma notificação</p>
              ) : (
                notifications.map((notif: any) => (
                  <div
                    key={notif.id}
                    className={`px-4 py-3 border-b border-border last:border-0 ${!notif.read ? "bg-primary/5" : ""}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        notif.type === "a_caminho" ? "bg-blue-100" :
                        notif.type === "chegou" ? "bg-green-100" :
                        notif.type === "vaccine" ? "bg-purple-100" :
                        "bg-primary/10"
                      }`}>
                        {notif.type === "a_caminho" ? <Navigation className="w-4 h-4 text-blue-700" /> :
                         notif.type === "chegou" ? <CheckCircle2 className="w-4 h-4 text-green-700" /> :
                         notif.type === "vaccine" ? <Syringe className="w-4 h-4 text-purple-700" /> :
                         <Bell className="w-4 h-4 text-primary" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-heading font-bold text-foreground">{notif.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{notif.message}</p>
                        <p className="text-[10px] text-muted-foreground mt-1">
                          {new Date(notif.created_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                      {!notif.read && <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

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
            const petVaccines = vaccines[pet.id] || [];
            const status = statusColors[pet.status] || "bg-muted text-muted-foreground";
            const lastVisit = petVisits[0];
            const liveStatus = lastVisit?.live_status ? liveStatusConfig[lastVisit.live_status] : null;
            const expiredVaccines = petVaccines.filter((v: any) => v.expiration_date && new Date(v.expiration_date) < new Date());
            const stamps = pet.loyalty_stamps || 0;
            const loyaltyCount = stamps % LOYALTY_TOTAL;
            const loyaltyCycles = Math.floor(stamps / LOYALTY_TOTAL);

            return (
              <div key={pet.id} className="bg-card rounded-2xl shadow-sm overflow-hidden">
                {/* Live Status Banner */}
                {liveStatus && (
                  <div className={`px-5 py-3 flex items-center gap-3 border-b ${liveStatus.color} animate-pulse`}>
                    <liveStatus.icon className="w-5 h-5" />
                    <p className="text-sm font-heading font-bold">{liveStatus.label}</p>
                  </div>
                )}

                {/* Expired vaccine alert */}
                {expiredVaccines.length > 0 && (
                  <div className="px-5 py-3 flex items-center gap-3 border-b bg-destructive/10 text-destructive">
                    <AlertTriangle className="w-5 h-5" />
                    <p className="text-sm font-heading font-bold">
                      {expiredVaccines.length} vacina{expiredVaccines.length > 1 ? "s" : ""} vencida{expiredVaccines.length > 1 ? "s" : ""}!
                    </p>
                  </div>
                )}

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
                  <button
                    onClick={() => setSelectedChat(selectedChat?.id === pet.id ? null : pet)}
                    className="absolute bottom-3 left-3 bg-primary text-primary-foreground px-3 py-1.5 rounded-full text-xs font-bold shadow-sm flex items-center gap-1.5 hover:scale-105 transition-transform"
                  >
                    💬 Chat
                  </button>
                </div>

                <div className="p-5 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-xl font-heading font-bold text-foreground">{pet.name}</h2>
                      <p className="text-sm text-muted-foreground">
                        {pet.species} • {pet.breed || "Sem raça"} • {pet.age} {pet.age === 1 ? "ano" : "anos"}
                        {pet.weight ? ` • ${pet.weight}kg` : ""}
                      </p>
                    </div>
                    <Link
                      to={`/pet/${pet.id}`}
                      target="_blank"
                      className="flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1.5 rounded-full text-xs font-heading font-bold hover:bg-primary/20 transition-colors"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      Cartão Digital
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>

                  {/* Loyalty Card */}
                  <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl p-4 border border-primary/20">
                    <div className="flex items-center gap-2 mb-2">
                      <Gift className="w-4 h-4 text-primary" />
                      <p className="text-xs font-heading font-bold text-primary">Cartão Fidelidade</p>
                      {loyaltyCycles > 0 && (
                        <span className="text-[10px] bg-primary text-primary-foreground px-2 py-0.5 rounded-full font-bold">
                          🎉 {loyaltyCycles}x resgatado!
                        </span>
                      )}
                    </div>
                    <div className="flex gap-1.5 flex-wrap">
                      {Array.from({ length: LOYALTY_TOTAL }).map((_, i) => (
                        <div
                          key={i}
                          className={`text-lg transition-all ${
                            i < loyaltyCount
                              ? "opacity-100 drop-shadow-sm scale-110"
                              : i === LOYALTY_TOTAL - 1
                              ? "opacity-30 animate-pulse"
                              : "opacity-15"
                          }`}
                        >
                          🐾
                        </div>
                      ))}
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-2">
                      {loyaltyCount}/{LOYALTY_TOTAL} serviços — {loyaltyCount === LOYALTY_TOTAL - 1
                        ? "🎁 Próximo serviço é gratuito!"
                        : `Faltam ${LOYALTY_TOTAL - loyaltyCount} para o serviço gratuito`}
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
                    {pet.feeding_routine && (
                      <div className="bg-background rounded-xl p-3 border border-border flex items-start gap-2">
                        <span className="text-sm mt-0.5">🍽️</span>
                        <div>
                          <p className="text-xs font-heading font-semibold text-muted-foreground">Rotina Alimentar</p>
                          <p className="text-sm text-foreground">{pet.feeding_routine}</p>
                        </div>
                      </div>
                    )}
                    {pet.behavior_notes && (
                      <div className="bg-background rounded-xl p-3 border border-border flex items-start gap-2">
                        <span className="text-sm mt-0.5">🧠</span>
                        <div>
                          <p className="text-xs font-heading font-semibold text-muted-foreground">Notas de Comportamento</p>
                          <p className="text-sm text-foreground">{pet.behavior_notes}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Vaccines */}
                  {petVaccines.length > 0 && (
                    <div className="bg-background rounded-xl p-4 border border-border">
                      <div className="flex items-center gap-2 mb-3">
                        <Syringe className="w-4 h-4 text-primary" />
                        <p className="text-xs font-heading font-semibold text-muted-foreground">Vacinas ({petVaccines.length})</p>
                      </div>
                      <div className="space-y-2">
                        {petVaccines.slice(0, 5).map((v: any) => {
                          const expired = v.expiration_date && new Date(v.expiration_date) < new Date();
                          return (
                            <div key={v.id} className="flex items-center justify-between text-xs">
                              <span className="text-foreground font-heading font-semibold">{v.name}</span>
                              <span className={expired ? "text-destructive font-bold" : "text-muted-foreground"}>
                                {v.expiration_date ? (expired ? "⚠️ Vencida " : "Vence ") + new Date(v.expiration_date).toLocaleDateString("pt-BR") : "Sem vencimento"}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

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
                        {petVisits.slice(0, 5).map((visit, i) => {
                          const photos = visitPhotos[visit.id] || [];
                          return (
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
                              {photos.length > 0 && (
                                <div className="mt-2">
                                  <p className="text-[10px] text-muted-foreground flex items-center gap-1 mb-1"><Camera className="w-3 h-3" /> {photos.length} foto{photos.length > 1 ? "s" : ""}</p>
                                  <div className="grid grid-cols-4 gap-1">
                                    {photos.slice(0, 4).map((p: any) => (
                                      <div key={p.id} className="aspect-square rounded-lg overflow-hidden border border-border">
                                        <img src={p.photo_url} alt="" className="w-full h-full object-cover" />
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                              {user?.email && (
                                <VisitRating
                                  visitId={visit.id}
                                  petId={pet.id}
                                  tutorEmail={user.email}
                                  existingRating={visitRatings[visit.id]}
                                  onRated={(r) => setVisitRatings((prev) => ({ ...prev, [visit.id]: r }))}
                                />
                              )}
                            </div>
                          );
                        })}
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

      {/* Chat Widget */}
      {selectedChat && user?.email && (
        <PetChat petId={selectedChat.id} senderType="tutor" senderEmail={user.email} petName={selectedChat.name} tutorName={selectedChat.tutor_name || user.email} sitterName="Giovanna" />
      )}
    </div>
  );
};

export default TutorDashboard;
