/**
 * Agenda da Gigi – Tutor vê horários ocupados e disponíveis
 * Permite se organizar e agendar nos slots livres
 */
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, ChevronLeft, ChevronRight, PawPrint, Loader2 } from "lucide-react";
import BottomNavigation from "@/components/BottomNavigation";
import sitterConfig, { AGENDA_HOURS } from "@/config/sitter";

const TutorAgenda = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [petsitter, setPetsitter] = useState<{ id: string; name: string; slug: string } | null>(null);
  const [busySlots, setBusySlots] = useState<Set<string>>(new Set());
  const [slotDetails, setSlotDetails] = useState<Record<string, { petName: string }>>({});
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [weekStart, setWeekStart] = useState<Date>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    d.setDate(diff);
    return new Date(d);
  });

  useEffect(() => {
    if (!user?.email) return;

    const run = async () => {
      const email = (user?.email || "").trim().toLowerCase();
      let psObj: { id: string; name: string; slug: string } | null = null;

      // 1) RPC com email explícito (mais confiável – usa mesmo valor do frontend)
      if (email) {
        const { data: rpcByEmail, error: err1 } = await supabase.rpc("get_tutor_petsitter_by_email", { p_email: user!.email });
        if (!err1 && rpcByEmail?.length) {
          const first = (rpcByEmail as any[])[0];
          psObj = {
            id: first.petsitter_id,
            name: first.petsitter_name || sitterConfig.sitterName,
            slug: first.petsitter_slug,
          };
        }
      }
      // 2) RPC get_tutor_pets_with_petsitter (case-insensitive via auth)
      if (!psObj) {
        const { data: rpcData, error: rpcError } = await supabase.rpc("get_tutor_pets_with_petsitter");
        if (!rpcError && rpcData?.length) {
          const first = (rpcData as any[])[0];
          psObj = {
            id: first.petsitter_id,
            name: first.petsitter_name || sitterConfig.sitterName,
            slug: first.petsitter_slug,
          };
        }
      }
      // 3) Query direta com filtro explícito (mesmo que TutorDashboard)
      if (!psObj) {
        const { data: petsData } = await supabase
          .from("pets")
          .select("id, petsitter_id, petsitters(id, name, slug)")
          .ilike("tutor_email", (user?.email || "").trim());
        if (petsData?.length) {
          const first = petsData[0] as any;
          const ps = first?.petsitters;
          if (ps) {
            const p = Array.isArray(ps) ? ps[0] : ps;
            psObj = { id: p.id, name: p.name || sitterConfig.sitterName, slug: p.slug };
          }
        }
      }
      if (!psObj) {
        setLoading(false);
        return;
      }
      setPetsitter(psObj);

      const today = new Date();
      const fromDate = today.toISOString().slice(0, 10);
      const toDate = new Date(today);
      toDate.setDate(toDate.getDate() + 21);
      const toStr = toDate.toISOString().slice(0, 10);

      let agendaSlots: { slot_date: string; slot_time: string; pet_name: string | null }[] | null = null;
      const { data: agendaData, error: agendaError } = await supabase.rpc("get_petsitter_agenda_slots", {
        p_petsitter_id: psObj.id,
        p_from_date: fromDate,
        p_to_date: toStr,
        p_tutor_email: user.email,
      });
      if (!agendaError && agendaData) agendaSlots = agendaData as any;

      if (!agendaSlots) {
        const { data: fallbackSlots, error: fallbackError } = await supabase.rpc("get_petsitter_busy_slots", {
          p_petsitter_id: psObj.id,
          p_from_date: fromDate,
          p_to_date: toStr,
        });
        if (!fallbackError && fallbackSlots) {
          agendaSlots = (fallbackSlots as { slot_date: string; slot_time: string }[]).map((r) => ({
            slot_date: r.slot_date,
            slot_time: r.slot_time,
            pet_name: null,
          }));
        }
      }

      if (agendaSlots?.length) {
        const set = new Set<string>();
        const details: Record<string, { petName: string }> = {};
        agendaSlots.forEach((r) => {
          const hour = r.slot_time?.slice(0, 2) || "08";
          const key = `${r.slot_date}T${hour}`;
          set.add(key);
          if (r.pet_name) details[key] = { petName: r.pet_name };
        });
        setBusySlots(set);
        setSlotDetails(details);
      }

      if (!selectedDate) {
        setSelectedDate(fromDate);
      }
      setLoading(false);
    };

    run();
  }, [user?.email]);

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });

  const slotKey = (date: string, time: string) => `${date}T${time.slice(0, 2)}`;
  const isSlotBusy = (date: string, time: string) => busySlots.has(slotKey(date, time));
  const getSlotPetName = (date: string, time: string) => slotDetails[slotKey(date, time)]?.petName;
  const isPast = (date: string, time: string) => {
    const dt = new Date(`${date}T${time}:00`);
    return dt <= new Date();
  };

  const goToBooking = (date: string, time: string) => {
    if (!petsitter) return;
    navigate(`/petsitter/${petsitter.slug}/agendar?date=${date}&time=${time}`);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="bg-card/95 backdrop-blur-xl border-b border-border px-4 py-4">
          <h1 className="font-heading font-bold text-foreground text-lg flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Agenda da {sitterConfig.sitterName}
          </h1>
        </header>
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
        <BottomNavigation variant="tutor" />
      </div>
    );
  }

  if (!petsitter) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="bg-card/95 backdrop-blur-xl border-b border-border px-4 py-4">
          <h1 className="font-heading font-bold text-foreground text-lg">Agenda</h1>
        </header>
        <main className="flex-1 max-w-2xl mx-auto px-4 py-8 text-center">
          <PawPrint className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="font-heading font-bold text-foreground text-lg">Nenhum pet vinculado</p>
          <p className="text-sm text-muted-foreground mt-2">
            Cadastre seu pet com a {sitterConfig.sitterName} para ver a agenda e agendar visitas.
          </p>
          {user?.email && (
            <p className="text-xs text-muted-foreground mt-3">
              Você está logada(o) como <strong className="text-foreground">{user.email}</strong>. O pet precisa ter este e-mail no cadastro.
            </p>
          )}
          <Link to="/tutor">
            <Button variant="outline" className="mt-6 rounded-xl">Voltar ao início</Button>
          </Link>
        </main>
        <BottomNavigation variant="tutor" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-card/95 backdrop-blur-xl border-b border-border sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <h1 className="font-heading font-bold text-foreground text-lg flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Agenda da {petsitter.name}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Toque em um horário disponível para agendar sua visita
          </p>
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6 pb-20">
        {/* Navegação da semana */}
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" size="icon" className="rounded-xl" onClick={prevWeek}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <span className="text-sm font-heading font-semibold text-foreground">
            {weekDays[0].toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })} – {weekDays[6].toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })}
          </span>
          <Button variant="ghost" size="icon" className="rounded-xl" onClick={nextWeek}>
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>

        {/* Dias da semana */}
        <div className="grid grid-cols-7 gap-1 mb-6">
          {weekDays.map((d) => {
            const dateStr = d.toISOString().slice(0, 10);
            const isSelected = selectedDate === dateStr;
            const isBeforeToday = dateStr < minDate;
            return (
              <button
                key={dateStr}
                type="button"
                onClick={() => !isBeforeToday && setSelectedDate(dateStr)}
                disabled={isBeforeToday}
                className={`py-2 px-1 rounded-xl text-center transition-colors min-h-[44px] touch-manipulation ${
                  isBeforeToday
                    ? "opacity-40 cursor-not-allowed"
                    : isSelected
                    ? "bg-primary text-primary-foreground font-heading font-bold"
                    : "bg-muted/50 hover:bg-muted"
                }`}
              >
                <span className="text-[10px] block uppercase text-muted-foreground">
                  {d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "")}
                </span>
                <span className="text-sm font-heading font-bold">{d.getDate()}</span>
              </button>
            );
          })}
        </div>

        {/* Horários do dia selecionado */}
        {selectedDate && (
          <div>
            <p className="text-sm font-heading font-semibold text-foreground mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              {new Date(selectedDate + "T12:00:00").toLocaleDateString("pt-BR", {
                weekday: "long",
                day: "2-digit",
                month: "long",
              })}
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {AGENDA_HOURS.map((time) => {
                const busy = isSlotBusy(selectedDate, time);
                const past = isPast(selectedDate, time);
                const available = !busy && !past;
                return (
                  <button
                    key={time}
                    type="button"
                    onClick={() => available && goToBooking(selectedDate, time)}
                    disabled={!available}
                    className={`py-3 px-4 rounded-xl text-sm font-heading font-semibold transition-all min-h-[44px] touch-manipulation ${
                      available
                        ? "bg-primary/10 text-primary hover:bg-primary/20 border border-primary/30 cursor-pointer"
                        : past
                        ? "bg-muted/30 text-muted-foreground cursor-not-allowed"
                        : "bg-muted/50 text-muted-foreground cursor-not-allowed"
                    }`}
                  >
                    {time}
                    {busy && (
                      <span className="block text-[10px] font-normal mt-0.5">
                        {getSlotPetName(selectedDate, time) || "Ocupado"}
                      </span>
                    )}
                    {available && <span className="block text-[10px] font-normal mt-0.5">Disponível</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <p className="text-xs text-muted-foreground mt-6 text-center">
          Os horários ocupados já têm visitas agendadas. Escolha um horário disponível para solicitar sua visita.
        </p>
      </main>

      <BottomNavigation variant="tutor" />
    </div>
  );
};

export default TutorAgenda;
