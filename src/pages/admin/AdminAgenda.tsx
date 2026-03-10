/**
 * Agenda personalizada da Gigi – calendário semanal
 * Mostra horários livres e marcados. Admin pode clicar em slot Livre para agendar (pet/tutor).
 */
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { usePetsitter } from "@/contexts/PetsitterContext";
import { supabase } from "@/integrations/supabase/client";
import { Calendar, ChevronLeft, ChevronRight, Clock, PawPrint, Loader2, Plus } from "lucide-react";
import sitterConfig, { AGENDA_HOURS } from "@/config/sitter";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { notificationsService } from "@/services/supabaseService";
import { createPayment } from "@/services/paymentService";

type BookingSlot = {
  id: string;
  date: string;
  time: string;
  petId: string;
  petName: string;
  petPhoto?: string | null;
  tutorName?: string;
  tutorEmail?: string;
  status: string;
};

const statusColors: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  confirmed: "bg-green-100 text-green-800 border-green-200",
  completed: "bg-blue-100 text-blue-800 border-blue-200",
  cancelled: "bg-muted text-muted-foreground",
};

const AdminAgenda = () => {
  const { petsitter, petsitterId } = usePetsitter();
  const [bookings, setBookings] = useState<BookingSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [createSlot, setCreateSlot] = useState<{ date: string; time: string } | null>(null);
  const [pets, setPets] = useState<any[]>([]);
  const [selectedPetId, setSelectedPetId] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [weekStart, setWeekStart] = useState<Date>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    d.setDate(diff);
    return new Date(d);
  });

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });

  const fromDate = weekDays[0].toISOString().slice(0, 10);
  const toDate = weekDays[6].toISOString().slice(0, 10);

  const fetchBookings = async () => {
    if (!petsitterId) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("bookings")
      .select(`
        id, date, time, status, pet_id,
        pets(name, photo_url, tutor_email, tutor_name),
        tutors(name, email)
      `)
      .eq("petsitter_id", petsitterId)
      .in("status", ["pending", "confirmed", "completed"])
      .gte("date", fromDate)
      .lte("date", toDate)
      .order("date", { ascending: true })
      .order("time", { ascending: true });

    if (!error && data) {
      const list: BookingSlot[] = (data || []).map((b: any) => {
        const pet = Array.isArray(b.pets) ? b.pets[0] : b.pets;
        const tutor = Array.isArray(b.tutors) ? b.tutors[0] : b.tutors;
        const timeStr = b.time ? (typeof b.time === "string" ? b.time.slice(0, 5) : `${String(b.time).padStart(2, "0")}:00`) : "08:00";
        return {
          id: b.id,
          date: b.date,
          time: timeStr,
          petId: b.pet_id,
          petName: pet?.name || "Pet",
          petPhoto: pet?.photo_url,
          tutorName: tutor?.name || pet?.tutor_email || "-",
          tutorEmail: tutor?.email || pet?.tutor_email,
          status: b.status,
        };
      });
      setBookings(list);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!petsitterId) {
      setBookings([]);
      setLoading(false);
      return;
    }
    fetchBookings();
  }, [petsitterId, fromDate, toDate]);

  const getBookingAt = (date: string, time: string) =>
    bookings.find((b) => b.date === date && b.time.startsWith(time.slice(0, 2)));

  const isPast = (date: string, time: string) => {
    const dt = new Date(`${date}T${time}:00`);
    return dt <= new Date();
  };

  const prevWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() - 7);
    setWeekStart(d);
  };

  const nextWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + 7);
    setWeekStart(d);
  };

  const minDate = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    if (!createSlot || !petsitterId) return;
    supabase
      .from("pets")
      .select("id, name, photo_url, tutor_name, tutor_email")
      .eq("petsitter_id", petsitterId)
      .order("name")
      .then(({ data }) => setPets(data || []));
    setSelectedPetId("");
  }, [createSlot, petsitterId]);

  const handleCreateBooking = async () => {
    if (!createSlot || !petsitterId || !selectedPetId) {
      toast.error("Selecione um pet");
      return;
    }
    const pet = pets.find((p) => p.id === selectedPetId);
    if (!pet?.tutor_email) {
      toast.error("Pet sem e-mail de tutor cadastrado");
      return;
    }
    setSubmitting(true);
    try {
      let { data: tutor } = await supabase
        .from("tutors")
        .select("id")
        .eq("petsitter_id", petsitterId)
        .ilike("email", (pet.tutor_email || "").trim())
        .maybeSingle();

      if (!tutor) {
        const { data: inserted, error: insErr } = await supabase
          .from("tutors")
          .insert({
            petsitter_id: petsitterId,
            email: pet.tutor_email,
            name: pet.tutor_name || pet.tutor_email?.split("@")[0] || "Tutor",
          })
          .select("id")
          .single();
        if (insErr) throw insErr;
        tutor = inserted;
      }

      const { data: booking, error } = await supabase.from("bookings").insert({
        petsitter_id: petsitterId,
        tutor_id: tutor!.id,
        pet_id: selectedPetId,
        date: createSlot.date,
        time: createSlot.time,
        service_type: "visita",
        price: 30,
        status: "pending",
        payment_type: "direct",
        payment_status: "pending",
        payment_method: null,
      })
      .select("id")
      .single();

      if (error) throw error;

      await createPayment({
        bookingId: booking.id,
        amount: 30,
        tutorId: tutor!.id,
        petsitterId,
        paymentType: "direct",
      });

      const sitterName = (petsitter?.name && !/^admin$/i.test(petsitter.name)) ? petsitter.name : sitterConfig.sitterName;
      await notificationsService.createForPet(
        selectedPetId,
        pet.tutor_email,
        "visit",
        "Novo agendamento criado 🐾",
        `A ${sitterName} criou um agendamento para ${pet.name} em ${new Date(createSlot.date).toLocaleDateString("pt-BR")} às ${createSlot.time}.`
      );

      toast.success("Agendamento criado! O tutor foi notificado.");
      setCreateSlot(null);
      fetchBookings();
    } catch (err: any) {
      toast.error(err.message || "Erro ao criar agendamento");
    } finally {
      setSubmitting(false);
    }
  };

  if (!petsitterId) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-heading font-bold text-foreground">Minha Agenda</h1>
        <div className="bg-card rounded-2xl p-12 text-center shadow-sm">
          <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="font-heading font-semibold text-foreground">Complete o cadastro</p>
          <p className="text-muted-foreground text-sm mt-1">Acesse Configurações ou o onboarding para vincular seu perfil.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground flex items-center gap-2">
          <Calendar className="w-7 h-7 text-primary" />
          Agenda da {petsitter?.name || sitterConfig.sitterName}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Horários ocupados e disponíveis da semana</p>
      </div>

      {/* Navegação da semana */}
      <div className="bg-card rounded-2xl p-4 shadow-sm flex items-center justify-between">
        <button
          type="button"
          onClick={prevWeek}
          className="p-2 rounded-xl hover:bg-muted transition-colors"
          title="Semana anterior"
        >
          <ChevronLeft className="w-5 h-5 text-foreground" />
        </button>
        <span className="text-sm font-heading font-semibold text-foreground">
          {weekDays[0].toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })} – {weekDays[6].toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })}
        </span>
        <button
          type="button"
          onClick={nextWeek}
          className="p-2 rounded-xl hover:bg-muted transition-colors"
          title="Próxima semana"
        >
          <ChevronRight className="w-5 h-5 text-foreground" />
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      ) : (
        <div className="bg-card rounded-2xl overflow-hidden shadow-sm border border-border">
          {/* Header: dias da semana */}
          <div className="grid grid-cols-8 gap-px bg-border">
            <div className="bg-muted/30 p-2 min-h-[44px]" />
            {weekDays.map((d) => {
              const dateStr = d.toISOString().slice(0, 10);
              const isToday = dateStr === new Date().toISOString().slice(0, 10);
              return (
                <div
                  key={dateStr}
                  className={`p-2 text-center ${isToday ? "bg-primary/10" : "bg-muted/30"}`}
                >
                  <span className="text-[10px] block uppercase text-muted-foreground">
                    {d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "")}
                  </span>
                  <span className={`text-sm font-heading font-bold ${isToday ? "text-primary" : "text-foreground"}`}>
                    {d.getDate()}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Linhas: horários */}
          <div className="divide-y divide-border">
            {AGENDA_HOURS.map((time) => (
              <div key={time} className="grid grid-cols-8 gap-px bg-border min-h-[56px]">
                <div className="bg-muted/20 flex items-center justify-center px-2">
                  <span className="text-xs font-heading font-semibold text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {time}
                  </span>
                </div>
                {weekDays.map((d) => {
                  const dateStr = d.toISOString().slice(0, 10);
                  const booking = getBookingAt(dateStr, time);
                  const past = dateStr < minDate || (dateStr === minDate && isPast(dateStr, time));
                  const isToday = dateStr === new Date().toISOString().slice(0, 10);

                  return (
                    <div
                      key={`${dateStr}-${time}`}
                      className={`p-1.5 min-h-[56px] ${
                        past ? "bg-muted/20" : "bg-card hover:bg-muted/30"
                      } ${isToday ? "ring-1 ring-inset ring-primary/20" : ""}`}
                    >
                      {booking ? (
                        <Link
                          to={`/admin/pets/${booking.petId}`}
                          className={`block w-full h-full rounded-lg p-2 border transition-colors hover:shadow-sm ${
                            statusColors[booking.status] || "bg-muted"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-white/80">
                              {booking.petPhoto ? (
                                <img src={booking.petPhoto} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <PawPrint className="w-4 h-4 text-muted-foreground" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-heading font-bold text-foreground truncate">{booking.petName}</p>
                              <p className="text-[10px] text-muted-foreground truncate">{booking.tutorName}</p>
                            </div>
                          </div>
                        </Link>
                      ) : !past ? (
                        <button
                          type="button"
                          onClick={() => setCreateSlot({ date: dateStr, time })}
                          className="w-full h-full rounded-lg border border-dashed border-primary/30 flex flex-col items-center justify-center gap-0.5 hover:bg-primary/5 hover:border-primary/50 transition-colors min-h-[52px]"
                        >
                          <Plus className="w-3.5 h-3.5 text-primary" />
                          <span className="text-[10px] text-muted-foreground">Livre</span>
                        </button>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Legenda */}
          <div className="p-4 bg-muted/20 flex flex-wrap gap-4 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              Pendente
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
              Confirmado
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
              Concluído
            </span>
            <span className="flex items-center gap-1.5 text-muted-foreground">
              Clique no pet para ver detalhes • Clique em Livre para agendar
            </span>
          </div>
        </div>
      )}

      {/* Modal: criar agendamento */}
      <Dialog open={!!createSlot} onOpenChange={(open) => !open && setCreateSlot(null)}>
        <DialogContent className="rounded-2xl max-w-md">
          <DialogHeader>
            <DialogTitle>Novo agendamento</DialogTitle>
          </DialogHeader>
          {createSlot && (
            <p className="text-sm text-muted-foreground">
              {new Date(createSlot.date + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" })} às {createSlot.time}
            </p>
          )}
          <div className="space-y-3">
            <label className="text-sm font-heading font-semibold text-foreground">Selecione o pet (e tutor)</label>
            <div className="max-h-[240px] overflow-y-auto space-y-2 border border-border rounded-xl p-2">
              {pets.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">Nenhum pet cadastrado. Cadastre um pet primeiro.</p>
              ) : (
                pets.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPetId(p.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-colors text-left ${
                      selectedPetId === p.id ? "border-primary bg-primary/10" : "border-border hover:bg-muted/50"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-sage-soft flex-shrink-0">
                      {p.photo_url ? <img src={p.photo_url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-lg">🐾</div>}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-heading font-bold text-foreground">{p.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{p.tutor_name || p.tutor_email || "Sem tutor"}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateSlot(null)} className="rounded-xl">
              Cancelar
            </Button>
            <Button onClick={handleCreateBooking} disabled={submitting || !selectedPetId} className="rounded-xl gap-2">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Criar agendamento
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminAgenda;
