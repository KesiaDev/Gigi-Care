import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { notificationsService } from "@/services/supabaseService";
import { requestPushPermission, showLocalNotification } from "@/services/notificationService";
import { useChatSound } from "@/hooks/useChatSound";
import { PawPrint, LogOut, Trash2, TrendingUp, Clock, Pill, Heart, ShieldCheck, Bell, MapPin, CheckCircle2, Navigation, Syringe, AlertTriangle, Camera, QrCode, Gift, ExternalLink, Star, ImageIcon, Award, Download, Share2, CalendarPlus, MapPinned } from "lucide-react";
import { petStoryService } from "@/services/petStoryService";
import { certificateService } from "@/services/certificateService";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import PetChat from "@/components/chat/PetChat";
import VisitRating from "@/components/tutor/VisitRating";
import VisitTimeline from "@/components/admin/VisitTimeline";
import WalkMap from "@/components/admin/WalkMap";
import LiveWalkMap from "@/components/tutor/LiveWalkMap";
import BottomNavigation from "@/components/BottomNavigation";
import BookingReviewForm from "@/components/tutor/BookingReviewForm";
import { deleteUserAccount } from "@/services/accountDeletionService";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import sitterConfig, { profileImage } from "@/config/sitter";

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

const ReviewForm = ({
  booking,
  petsitterName,
  petName,
  onSubmit,
  loading,
}: {
  booking: any;
  petsitterName: string;
  petName: string;
  onSubmit: (rating: number, comment: string) => Promise<void>;
  loading: boolean;
}) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  return (
    <div className="bg-background rounded-xl p-4 border border-border">
      <p className="text-sm font-heading font-semibold text-foreground">
        {petName} com {petsitterName} • {new Date(booking.date).toLocaleDateString("pt-BR")}
      </p>
      <div className="flex gap-1 mt-2 mb-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => setRating(i)}
            className="p-1"
            title={`Avaliar ${i} estrela${i > 1 ? "s" : ""}`}
          >
            <Star className={`w-5 h-5 ${i <= rating ? "fill-amber-400 text-amber-400" : "text-muted"}`} />
          </button>
        ))}
      </div>
      <Textarea
        placeholder="Comentário (opcional)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        className="rounded-xl mb-2 text-sm"
        rows={2}
      />
      <Button
        size="sm"
        className="rounded-xl"
        disabled={loading}
        onClick={() => onSubmit(rating, comment)}
      >
        {loading ? "Enviando..." : "Enviar avaliação"}
      </Button>
    </div>
  );
};

const TutorDashboard = () => {
  const { playSound } = useChatSound();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pets, setPets] = useState<any[]>([]);
  const [visits, setVisits] = useState<Record<string, any[]>>({});
  const [weights, setWeights] = useState<Record<string, any[]>>({});
  const [vaccines, setVaccines] = useState<Record<string, any[]>>({});
  const [visitPhotos, setVisitPhotos] = useState<Record<string, any[]>>({});
  const [visitSessions, setVisitSessions] = useState<Record<string, any>>({});
  const [visitEvents, setVisitEvents] = useState<Record<string, any[]>>({});
  const [visitReports, setVisitReports] = useState<Record<string, any>>({});
  const [visitWalkTracks, setVisitWalkTracks] = useState<Record<string, any[]>>({});
  const [visitRatings, setVisitRatings] = useState<Record<string, any>>({});
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [completedBookings, setCompletedBookings] = useState<any[]>([]);
  const [upcomingBookings, setUpcomingBookings] = useState<any[]>([]);
  const [reviewedIds, setReviewedIds] = useState<Set<string>>(new Set());
  const [submittingReview, setSubmittingReview] = useState<string | null>(null);
  const [petStories, setPetStories] = useState<any[]>([]);
  const [visitCertificates, setVisitCertificates] = useState<Record<string, any>>({});
  const unreadCount = notifications.filter((n: any) => !n.read).length;

  useEffect(() => {
    if (!user?.email) return;

    const fetchData = async () => {
      const { data: petsData } = await supabase
        .from("pets")
        .select("*, petsitters(id, name, logo_url)")
        .ilike("tutor_email", (user.email || "").trim())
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

      const visitIds = (visitsRes.data || []).map((v: any) => v.id);
      if (visitIds.length > 0) {
        const [sessionsRes, eventsRes, reportsRes, tracksRes] = await Promise.all([
          supabase.from("visit_sessions").select("*").in("visit_id", visitIds),
          supabase.from("visit_events").select("*").in("visit_id", visitIds).order("created_at", { ascending: true }),
          supabase.from("visit_reports").select("*").in("visit_id", visitIds),
          supabase.from("walk_tracks").select("*").in("visit_id", visitIds).order("timestamp", { ascending: true }),
        ]);
        const sessMap: Record<string, any> = {};
        (sessionsRes.data || []).forEach((s: any) => { sessMap[s.visit_id] = s; });
        const evtMap: Record<string, any[]> = {};
        (eventsRes.data || []).forEach((e: any) => {
          if (!evtMap[e.visit_id]) evtMap[e.visit_id] = [];
          evtMap[e.visit_id].push(e);
        });
        const repMap: Record<string, any> = {};
        (reportsRes.data || []).forEach((r: any) => { repMap[r.visit_id] = r; });
        const trkMap: Record<string, any[]> = {};
        (tracksRes.data || []).forEach((t: any) => {
          if (!trkMap[t.visit_id]) trkMap[t.visit_id] = [];
          trkMap[t.visit_id].push(t);
        });
        setVisitSessions(sessMap);
        setVisitEvents(evtMap);
        setVisitReports(repMap);
        setVisitWalkTracks(trkMap);
      }

      setVisits(groupedVisits);
      setWeights(groupedWeights);
      setVaccines(groupedVaccines);
      setVisitPhotos(groupedPhotos);
      setVisitRatings(ratingsMap);
      setNotifications(notifs);

      try {
        const stories = await petStoryService.listByPetIds(petIds);
        setPetStories(stories || []);
      } catch {
        setPetStories([]);
      }

      if (visitIds.length > 0) {
        try {
          const certs = await certificateService.listByVisitIds(visitIds);
          const certMap: Record<string, any> = {};
          (certs || []).forEach((c: any) => { certMap[c.visit_id] = c; });
          setVisitCertificates(certMap);
        } catch {
          setVisitCertificates({});
        }
      }

      setLoading(false);
    };

    const fetchCompletedBookings = async () => {
      try {
        const { data: tutors } = await supabase.from("tutors").select("id").eq("email", user!.email!);
        if (!tutors?.length) return;
        const tutorIds = tutors.map((t) => t.id);
        const { data: bookings } = await supabase
          .from("bookings")
          .select("*, pets(name), petsitters(name, slug)")
          .in("tutor_id", tutorIds)
          .eq("status", "completed")
          .order("date", { ascending: false });
        let reviewedSet = new Set<string>();
        const ids = (bookings || []).map((b: any) => b.id).filter(Boolean);
        if (ids.length > 0) {
          try {
            const { data: revs } = await supabase.from("reviews").select("booking_id").in("booking_id", ids);
            reviewedSet = new Set((revs || []).map((r: any) => r.booking_id).filter(Boolean));
          } catch {}
        }
        setCompletedBookings(bookings || []);
        setReviewedIds(reviewedSet);
      } catch {}
    };

    const fetchUpcomingBookings = async () => {
      try {
        const { data: tutors } = await supabase.from("tutors").select("id").eq("email", user!.email!);
        if (!tutors?.length) return;
        const tutorIds = tutors.map((t) => t.id);
        const { data: upcoming } = await supabase
          .from("bookings")
          .select("*, pets(name, photo_url), petsitters(name, slug)")
          .in("tutor_id", tutorIds)
          .in("status", ["pending", "confirmed"])
          .gte("date", new Date().toISOString().slice(0, 10))
          .order("date", { ascending: true })
          .order("time", { ascending: true })
          .limit(8);
        setUpcomingBookings(upcoming || []);
      } catch {
        setUpcomingBookings([]);
      }
    };

    fetchData();
    fetchCompletedBookings();
    fetchUpcomingBookings();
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

    // Realtime: visit_events (timeline) – atualiza quando pet sitter adiciona evento
    const eventsChannel = supabase
      .channel("tutor-visit-events")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "visit_events" },
        (payload) => {
          const evt = payload.new as any;
          setVisitEvents((prev) => ({
            ...prev,
            [evt.visit_id]: [...(prev[evt.visit_id] || []), evt],
          }));
        }
      )
      .subscribe();

    // Realtime: visit_reports – quando pet sitter publica relatório
    const reportsChannel = supabase
      .channel("tutor-visit-reports")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "visit_reports" },
        (payload) => {
          const report = payload.new as any;
          setVisitReports((prev) => ({ ...prev, [report.visit_id]: report }));
          showLocalNotification("Relatório da visita disponível 📋", "A pet sitter publicou o relatório da visita. Confira!");
          playSound();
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
      supabase.removeChannel(eventsChannel);
      supabase.removeChannel(reportsChannel);
      supabase.removeChannel(chatChannel);
    };
  }, [user?.email, playSound]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleMarkAllRead = async () => {
    await notificationsService.markAllAsRead();
    setNotifications((prev) => prev.map((n: any) => ({ ...n, read: true })));
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await deleteUserAccount();
      toast({ title: "Conta excluída", description: "Redirecionando..." });
      await logout();
      navigate("/login");
    } catch (err: any) {
      toast({ title: "Erro ao excluir conta", description: err?.message || "Tente novamente mais tarde.", variant: "destructive" });
    } finally {
      setDeleting(false);
      setShowDeleteDialog(false);
    }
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
      <header className="bg-card/95 backdrop-blur-xl border-b border-border sticky top-0 z-10 shadow-soft">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center border border-primary/10">
              <PawPrint className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="font-heading font-bold text-foreground text-lg">Meus Pets</h1>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative min-w-[44px] min-h-[44px] rounded-xl bg-background border border-border flex items-center justify-center hover:bg-muted hover:scale-105 transition-all duration-200 touch-manipulation"
            >
              <Bell className="w-5 h-5 text-muted-foreground" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
            <Button variant="ghost" size="sm" onClick={() => setShowDeleteDialog(true)} className="gap-2 text-destructive/80 hover:text-destructive min-h-[44px] touch-manipulation" title="Excluir conta">
              <Trash2 className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2 text-muted-foreground min-h-[44px] touch-manipulation">
              <LogOut className="w-4 h-4" /> Sair
            </Button>
          </div>
        </div>
      </header>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir conta?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Todos os seus dados (pets, visitas, fotos, mensagens) serão removidos permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl" disabled={deleting}>Cancelar</AlertDialogCancel>
            <Button variant="destructive" onClick={handleDeleteAccount} disabled={deleting} className="rounded-xl">
              {deleting ? "Excluindo..." : "Excluir conta"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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

      <main className="max-w-2xl mx-auto px-4 py-6 pb-20 md:pb-6 space-y-6">
        {/* Próximas visitas + Agendar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/tutor/agenda"
            className="bg-gradient-to-br from-primary/15 to-primary/5 rounded-2xl p-5 border-2 border-primary/20 hover:border-primary/40 transition-all flex items-center gap-4 group"
          >
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <CalendarPlus className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="font-heading font-bold text-foreground text-sm">Agendar visita</p>
              <p className="text-xs text-muted-foreground mt-0.5">Ver horários disponíveis da {sitterConfig.sitterName}</p>
            </div>
          </Link>
          {upcomingBookings.length > 0 && (
            <Link
              to="/tutor/agenda"
              className="bg-card rounded-2xl p-5 border border-border shadow-sm hover:shadow-md transition-all"
            >
              <p className="font-heading font-bold text-foreground text-sm flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                Próximas visitas
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {upcomingBookings.length} agendada{upcomingBookings.length > 1 ? "s" : ""}
              </p>
              <div className="mt-2 flex gap-2 overflow-x-auto">
                {upcomingBookings.slice(0, 3).map((b: any) => {
                  const pet = Array.isArray(b.pets) ? b.pets[0] : b.pets;
                  const date = new Date(b.date + "T12:00:00");
                  const tomorrow = new Date();
                  tomorrow.setDate(tomorrow.getDate() + 1);
                  const isTomorrow = date.toDateString() === tomorrow.toDateString();
                  const isToday = date.toDateString() === new Date().toDateString();
                  return (
                    <div key={b.id} className="flex-shrink-0 px-2 py-1.5 rounded-lg bg-muted/50 text-xs">
                      <span className="font-heading font-semibold text-foreground">{pet?.name}</span>
                      <span className="text-muted-foreground block">
                        {isToday ? "Hoje" : isTomorrow ? "Amanhã" : date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })} às {String(b.time).slice(0, 5)}
                      </span>
                      {b.price > 0 && (
                        <span className="text-muted-foreground block mt-0.5">
                          R$ {Number(b.price).toFixed(2).replace(".", ",")} • {b.payment_type === "direct" ? "Direto" : "GigiCare"} • {b.payment_status === "paid" ? "Pago" : "Pendente"}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
              {upcomingBookings[0] && (() => {
                const next = upcomingBookings[0];
                const date = new Date(next.date + "T12:00:00");
                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 1);
                return date.toDateString() === tomorrow.toDateString() ? (
                  <p className="text-[10px] text-primary/80 mt-2 font-heading font-medium">
                    💡 Amanhã: deixe água fresca e a chave pronta para a {sitterConfig.sitterName}
                  </p>
                ) : null;
              })()}
            </Link>
          )}
        </div>

        {/* Avaliar visitas concluídas */}
        {completedBookings.filter((b) => !reviewedIds.has(b.id)).length > 0 && (
          <div className="bg-card rounded-2xl p-5 shadow-sm border border-border space-y-4">
            <h2 className="font-heading font-bold text-foreground text-sm flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500" />
              Avaliar visitas concluídas
            </h2>
            {completedBookings
              .filter((b) => !reviewedIds.has(b.id))
              .map((b) => {
                const ps = (b as any).petsitters;
                const pet = (b as any).pets;
                return (
                  <BookingReviewForm
                    key={b.id}
                    booking={b}
                    petsitterName={ps?.name || "Pet Sitter"}
                    petName={pet?.name || "Pet"}
                    onSubmit={async (r, c) => {
                      setSubmittingReview(b.id);
                      try {
                        const { data: tutor } = await supabase
                          .from("tutors")
                          .select("id")
                          .eq("id", b.tutor_id)
                          .single();
                        await supabase.from("reviews").insert({
                          petsitter_id: b.petsitter_id,
                          tutor_id: b.tutor_id,
                          tutor_email: user!.email!,
                          rating: r,
                          comment: c || "",
                          booking_id: b.id,
                        });
                        setReviewedIds((prev) => new Set([...prev, b.id]));
                      } finally {
                        setSubmittingReview(null);
                      }
                    }}
                    loading={submittingReview === b.id}
                  />
                );
              })}
          </div>
        )}

        {/* Histórias do seu pet */}
        {pets.length > 0 && (
          <div className="bg-card rounded-2xl p-5 shadow-sm border border-border">
            <h2 className="font-heading font-bold text-foreground text-sm flex items-center gap-2 mb-4">
              <ImageIcon className="w-4 h-4 text-primary" />
              Histórias do seu pet
            </h2>
            {petStories.length === 0 ? (
              <div className="flex flex-col items-center py-4 text-center">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-3">
                  <ImageIcon className="w-8 h-8 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground">Nenhuma história ainda</p>
                <p className="text-xs text-muted-foreground mt-1">As histórias são criadas automaticamente quando a {sitterConfig.sitterName} finaliza o relatório da visita. Em breve você verá os momentos do seu pet aqui!</p>
              </div>
            ) : (
              <div className="flex gap-3 overflow-x-auto pb-2 -mx-1">
                {petStories.map((s: any) => {
                  const data = s.story_data || {};
                  const visit = s.visits;
                  const pet = visit?.pets;
                  const photoUrl = data.pet_photo_url || pet?.photo_url;
                  const petName = data.pet_name || pet?.name || "Pet";
                  const visitDate = data.visit_date || visit?.date || s.created_at;
                  return (
                    <Link
                      key={s.id}
                      to={`/story/${s.share_token}`}
                      className="flex-shrink-0 w-28 flex flex-col items-center gap-2 p-3 rounded-xl border border-border hover:border-primary/30 hover:bg-primary/5 transition-colors"
                    >
                      <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-primary/20">
                        {photoUrl ? (
                          <img src={photoUrl} alt={petName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-2xl bg-primary/10">🐾</div>
                        )}
                      </div>
                      <p className="text-xs font-heading font-bold text-foreground truncate w-full text-center">{petName}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {new Date(visitDate + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}
                      </p>
                      <span className="text-[10px] font-heading font-semibold text-primary">Ver história</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}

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
            const ps = Array.isArray((pet as any).petsitters) ? (pet as any).petsitters[0] : (pet as any).petsitters;

            return (
              <div key={pet.id} className="bg-card rounded-2xl shadow-soft overflow-hidden border border-border/50 hover:shadow-card-hover transition-shadow duration-300">
                {/* Live Status Banner */}
                {liveStatus && (
                  <div className={`px-5 py-3 flex items-center gap-3 border-b ${liveStatus.color} ${lastVisit?.live_status === "a_caminho" ? "animate-pulse" : ""}`}>
                    <liveStatus.icon className="w-5 h-5" />
                    <p className="text-sm font-heading font-bold">{liveStatus.label}</p>
                    {lastVisit?.live_status === "a_caminho" && (
                      <MapPinned className="w-5 h-5 ml-auto opacity-80" title="Acompanhe no mapa" />
                    )}
                  </div>
                )}

                {/* Mapa ao vivo – Onde está a Gigi? Acompanhe em tempo real */}
                {lastVisit?.live_status === "a_caminho" && lastVisit?.id && (
                  <div className="px-5 py-4 border-b bg-gradient-to-b from-primary/10 to-primary/5">
                    <p className="text-xs font-heading font-semibold text-primary mb-2 flex items-center gap-1.5">
                      <MapPinned className="w-4 h-4" />
                      Onde está a {ps?.name || sitterConfig.sitterName}? Acompanhe ao vivo
                    </p>
                    <LiveWalkMap
                      visitId={lastVisit.id}
                      petName={pet.name}
                      sitterPhotoUrl={ps?.logo_url || profileImage}
                      sitterName={ps?.name || sitterConfig.sitterName}
                      isOnTheWay
                      destinationLat={pet.latitude}
                      destinationLng={pet.longitude}
                      petPhotoUrl={pet.photo_url}
                    />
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
                    type="button"
                    onClick={() => setSelectedChat(selectedChat?.id === pet.id ? null : pet)}
                    className="absolute bottom-3 left-3 bg-primary text-primary-foreground px-4 py-2.5 rounded-full text-xs font-bold shadow-sm flex items-center gap-1.5 hover:scale-105 transition-transform min-h-[44px] touch-manipulation cursor-pointer"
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
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 bg-primary/10 text-primary px-4 py-2.5 rounded-full text-xs font-heading font-bold hover:bg-primary/20 transition-colors min-h-[44px] touch-manipulation"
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
                          const report = visitReports[visit.id];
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
                              {report?.notes && (
                                <div className="mt-2 p-3 rounded-xl bg-primary/5 border border-primary/20">
                                  <p className="text-[10px] font-heading font-bold text-primary uppercase tracking-wide mb-1">
                                    {report.ai_generated ? "✨ Relatório da visita" : "📋 Relatório"}
                                  </p>
                                  <p className="text-sm text-foreground leading-relaxed">{report.notes}</p>
                                </div>
                              )}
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
                              {(visitWalkTracks[visit.id] || []).length > 0 && (
                                <div className="mt-3">
                                  <p className="text-[10px] text-muted-foreground flex items-center gap-1 mb-1.5"><MapPin className="w-3 h-3" /> Mapa do passeio</p>
                                  <WalkMap tracks={visitWalkTracks[visit.id] || []} className="mt-1" />
                                  {(() => {
                                    const evts = (visitEvents[visit.id] || []).filter((e: any) => e.event_type === "walk_start" || e.event_type === "walk_end");
                                    const startEvt = evts.find((e: any) => e.event_type === "walk_start");
                                    const endEvt = evts.find((e: any) => e.event_type === "walk_end");
                                    if (startEvt || endEvt) {
                                      return (
                                        <p className="text-[10px] text-muted-foreground mt-1.5">
                                          {startEvt && `Início: ${new Date(startEvt.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`}
                                          {startEvt && endEvt && " • "}
                                          {endEvt && `Fim: ${new Date(endEvt.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`}
                                        </p>
                                      );
                                    }
                                    return null;
                                  })()}
                                </div>
                              )}
                              {visitCertificates[visit.id] && (
                                <div className="mt-3 p-3 rounded-xl bg-primary/5 border border-primary/20">
                                  <p className="text-[10px] font-heading font-bold text-primary uppercase tracking-wide mb-2 flex items-center gap-1.5">
                                    <Award className="w-3.5 h-3.5" /> Certificado do passeio
                                  </p>
                                  <img
                                    src={visitCertificates[visit.id].certificate_image_url}
                                    alt="Certificado"
                                    className="w-full rounded-lg border border-border mb-2 max-h-48 object-cover object-top"
                                  />
                                  <div className="flex gap-2 flex-wrap">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="rounded-xl gap-1.5 text-xs h-8"
                                      onClick={() => {
                                        const a = document.createElement("a");
                                        a.href = visitCertificates[visit.id].certificate_image_url;
                                        a.download = `certificado-passeio-${pet.name}-${visit.date}.png`;
                                        a.click();
                                      }}
                                    >
                                      <Download className="w-3.5 h-3.5" /> Baixar
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="rounded-xl gap-1.5 text-xs h-8"
                                      onClick={() => {
                                        const url = `${window.location.origin}/certificate/${visitCertificates[visit.id].share_token}`;
                                        navigator.clipboard.writeText(url);
                                        if (navigator.share) {
                                          navigator.share({
                                            title: `Certificado de passeio - ${pet.name}`,
                                            url,
                                            text: `${pet.name} realizou um passeio incrível! Confira o certificado.`,
                                          }).catch(() => {});
                                        }
                                      }}
                                    >
                                      <Share2 className="w-3.5 h-3.5" /> Compartilhar
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="rounded-xl gap-1.5 text-xs h-8"
                                      onClick={() => navigate(`/certificate/${visitCertificates[visit.id].share_token}`)}
                                    >
                                      <ExternalLink className="w-3.5 h-3.5" /> Ver link
                                    </Button>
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
        <PetChat
          key={selectedChat.id}
          petId={selectedChat.id}
          senderType="tutor"
          senderEmail={user.email}
          petName={selectedChat.name}
          tutorName={selectedChat.tutor_name || user.email}
          defaultOpen={true}
        />
      )}

      {/* Bottom Navigation (app / mobile) */}
      <BottomNavigation variant="tutor" />
    </div>
  );
};

export default TutorDashboard;
