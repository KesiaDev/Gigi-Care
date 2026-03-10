/**
 * Dashboard de Agendamentos – Admin
 * Agenda semanal + Lista. Ações: confirmar, cancelar, marcar concluído.
 */
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { usePetsitter } from "@/contexts/PetsitterContext";
import { Button } from "@/components/ui/button";
import { Calendar, Check, X, Loader2, Clock, PawPrint, CalendarDays, List } from "lucide-react";
import { toast } from "sonner";
import { notificationsService } from "@/services/supabaseService";
import sitterConfig from "@/config/sitter";
import AdminAgenda from "./AdminAgenda";

const statusLabels: Record<string, { label: string; color: string }> = {
  pending: { label: "Pendente", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" },
  confirmed: { label: "Confirmado", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  completed: { label: "Concluído", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  cancelled: { label: "Cancelado", color: "bg-muted text-muted-foreground" },
};

const AdminBookings = () => {
  const [view, setView] = useState<"agenda" | "lista">("agenda");
  const { petsitterId, petsitter } = usePetsitter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "confirmed" | "completed">("all");

  const fetchBookings = async () => {
    if (!petsitterId) {
      setBookings([]);
      setLoading(false);
      return;
    }
    let q = supabase
      .from("bookings")
      .select("*, pets(name, photo_url, tutor_email), tutors(email, name)")
      .eq("petsitter_id", petsitterId)
      .order("date", { ascending: true })
      .order("time", { ascending: true });

    if (filter !== "all") q = q.eq("status", filter);

    const { data, error } = await q;
    if (error) {
      toast.error("Erro ao carregar agendamentos");
      setBookings([]);
    } else {
      setBookings(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    setLoading(true);
    fetchBookings();
  }, [petsitterId, filter]);

  const updateStatus = async (id: string, status: string, petId: string, tutorEmail: string, petName: string, date: string, time: string) => {
    try {
      const { error } = await supabase
        .from("bookings")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", id);

      if (error) throw error;

      const sitterName = (petsitter?.name && !/^admin$/i.test(petsitter.name)) ? petsitter.name : sitterConfig.sitterName;
      const msg =
        status === "confirmed"
          ? `A ${sitterName} confirmou sua visita para ${petName} em ${new Date(date).toLocaleDateString("pt-BR")} às ${time}! ✅`
          : status === "cancelled"
          ? `A ${sitterName} cancelou o agendamento para ${petName} em ${new Date(date).toLocaleDateString("pt-BR")}.`
          : status === "completed"
          ? `A ${sitterName} concluiu a visita de ${petName}. Obrigada por confiar! 🐾`
          : "";

      if (msg)
        await notificationsService.createForPet(
          petId,
          tutorEmail,
          status === "confirmed" ? "booking_confirmed" : status === "cancelled" ? "booking_cancelled" : "visit",
          status === "confirmed" ? "Visita confirmada ✅" : status === "cancelled" ? "Agendamento cancelado" : "Visita concluída",
          msg
        );

      toast.success(status === "confirmed" ? "Agendamento confirmado" : status === "cancelled" ? "Agendamento cancelado" : "Marcado como concluído");
      fetchBookings();
    } catch (err: any) {
      toast.error(err.message || "Erro ao atualizar");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground">Agendamentos</h1>
          <p className="text-muted-foreground text-sm mt-1">Agenda da semana ou lista de visitas</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={view === "agenda" ? "default" : "outline"}
            size="sm"
            className="rounded-xl gap-2"
            onClick={() => setView("agenda")}
          >
            <CalendarDays className="w-4 h-4" />
            Agenda
          </Button>
          <Button
            variant={view === "lista" ? "default" : "outline"}
            size="sm"
            className="rounded-xl gap-2"
            onClick={() => setView("lista")}
          >
            <List className="w-4 h-4" />
            Lista
          </Button>
        </div>
      </div>

      {view === "agenda" ? (
        <AdminAgenda />
      ) : (
        <>
      {/* Filtros */}
      <div className="flex flex-wrap gap-2">
        {(["all", "pending", "confirmed", "completed"] as const).map((f) => (
          <Button
            key={f}
            variant={filter === f ? "default" : "outline"}
            size="sm"
            className="rounded-xl"
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "Todos" : statusLabels[f]?.label || f}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : !petsitterId ? (
        <div className="bg-card rounded-2xl p-12 text-center shadow-sm">
          <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="font-heading font-semibold text-foreground">Complete o cadastro</p>
          <p className="text-muted-foreground text-sm mt-1">
            Vincule sua conta ao petsitter em <strong>Configurações</strong> ou acesse o onboarding.
          </p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-card rounded-2xl p-12 text-center shadow-sm">
          <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="font-heading font-semibold text-foreground">Nenhum agendamento</p>
          <p className="text-muted-foreground text-sm mt-1">
            {filter === "all" ? "Os agendamentos aparecerão aqui quando tutores solicitarem visitas." : `Nenhum agendamento ${statusLabels[filter]?.label?.toLowerCase()}.`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => {
            const pet = (b as any).pets;
            const tutor = (b as any).tutors;
            const st = statusLabels[b.status] || statusLabels.pending;
            return (
              <div
                key={b.id}
                className="bg-card rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-12 h-12 rounded-xl bg-sage-soft overflow-hidden flex-shrink-0">
                    {pet?.photo_url ? (
                      <img src={pet.photo_url} alt={pet?.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xl">
                        <PawPrint className="w-6 h-6 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-heading font-bold text-foreground">{pet?.name || "Pet"}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(b.date).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short" })} às {b.time}
                    </p>
                    <p className="text-xs text-muted-foreground">{tutor?.email || pet?.tutor_email}</p>
                    {(b.price > 0 || b.payment_type) && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {b.price > 0 && `R$ ${Number(b.price).toFixed(2).replace(".", ",")}`}
                        {b.payment_type && ` • ${b.payment_type === "direct" ? "Direto" : "GigiCare"}`}
                        {b.payment_status && ` • ${b.payment_status === "paid" ? "Pago" : "Pendente"}`}
                      </p>
                    )}
                  </div>
                </div>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${st.color}`}>{st.label}</span>
                <div className="flex gap-2 flex-shrink-0">
                  {b.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        className="rounded-xl gap-1.5"
                        onClick={() => updateStatus(b.id, "confirmed", b.pet_id, tutor?.email || pet?.tutor_email, pet?.name, b.date, b.time)}
                      >
                        <Check className="w-4 h-4" />
                        Confirmar
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="rounded-xl gap-1.5"
                        onClick={() => updateStatus(b.id, "cancelled", b.pet_id, tutor?.email || pet?.tutor_email, pet?.name, b.date, b.time)}
                      >
                        <X className="w-4 h-4" />
                        Cancelar
                      </Button>
                    </>
                  )}
                  {b.status === "confirmed" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-xl gap-1.5"
                      onClick={() => updateStatus(b.id, "completed", b.pet_id, tutor?.email || pet?.tutor_email, pet?.name, b.date, b.time)}
                    >
                      <Clock className="w-4 h-4" />
                      Concluir
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
        </>
      )}
    </div>
  );
};

export default AdminBookings;
