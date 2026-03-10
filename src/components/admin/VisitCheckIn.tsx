/**
 * VisitCheckIn – Iniciar/Finalizar visita com GPS
 * Usa geolocalização (Capacitor ou navigator)
 */
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { MapPin, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { getCurrentPosition } from "@/utils/geolocation";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import sitterConfig from "@/config/sitter";

interface VisitCheckInProps {
  visitId: string;
  petsitterId: string;
  petId: string;
  petName: string;
  tutorEmail?: string | null;
  initialSession?: any;
  onSessionStart?: (session: any) => void;
  onSessionEnd?: (session: any) => void;
  onNotifyTutor?: (title: string, message: string) => Promise<void>;
  /** Disparado ao finalizar visita – gera história automaticamente em background */
  onVisitEnded?: (visitId: string) => void | Promise<void>;
}

export default function VisitCheckIn({
  visitId,
  petsitterId,
  petId,
  petName,
  tutorEmail,
  initialSession,
  onSessionStart,
  onSessionEnd,
  onNotifyTutor,
}: VisitCheckInProps) {
  const [session, setSession] = useState<any>(initialSession ?? null);
  useEffect(() => {
    if (initialSession) setSession(initialSession);
  }, [initialSession]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { t } = useTranslation();

  const handleStart = async () => {
    if (typeof window !== "undefined" && !window.confirm(t("permission_location_rationale"))) return;
    setLoading(true);
    try {
      let pos: { latitude: number; longitude: number } | null = null;
      try {
        pos = await getCurrentPosition();
      } catch {
        // Localização opcional – permite iniciar visita mesmo sem GPS (ex.: 403 do Google em localhost)
      }
      const { data, error } = await supabase
        .from("visit_sessions")
        .insert({
          visit_id: visitId,
          petsitter_id: petsitterId,
          start_time: new Date().toISOString(),
          start_lat: pos?.latitude ?? null,
          start_lng: pos?.longitude ?? null,
        } as any)
        .select()
        .single();
      if (error) throw error;

      await supabase
        .from("visit_events")
        .insert({
          visit_id: visitId,
          petsitter_id: petsitterId,
          event_type: "checkin",
          description: "Visita iniciada",
        } as any);

      await supabase
        .from("visits")
        .update({ live_status: "em_andamento" } as any)
        .eq("id", visitId);

      setSession(data);
      onSessionStart?.(data);

      if (tutorEmail && onNotifyTutor) {
        await onNotifyTutor(
          "Visita iniciada 📍",
          `A ${sitterConfig.sitterName} iniciou a visita de ${petName}. Você pode acompanhar em tempo real.`
        );
      }
      toast({ title: "Visita iniciada!", description: pos ? "Localização registrada." : "Visita iniciada. Ative o GPS para registrar a rota do passeio." });
    } catch (err: any) {
      toast({
        title: "Erro ao iniciar",
        description: err.message || "Ative a localização e tente novamente.",
        variant: "destructive",
      });
    }
    setLoading(false);
  };

  const handleEnd = async () => {
    setLoading(true);
    try {
      let pos: { latitude: number; longitude: number } | null = null;
      try {
        pos = await getCurrentPosition();
      } catch {
        // Localização opcional no encerramento
      }
      const { data, error } = await supabase
        .from("visit_sessions")
        .update({
          end_time: new Date().toISOString(),
          end_lat: pos?.latitude ?? null,
          end_lng: pos?.longitude ?? null,
        } as any)
        .eq("id", session.id)
        .select()
        .single();
      if (error) throw error;

      await supabase
        .from("visit_events")
        .insert({
          visit_id: visitId,
          petsitter_id: petsitterId,
          event_type: "checkout",
          description: "Visita finalizada",
        } as any);

      await supabase
        .from("visits")
        .update({ live_status: "finalizada" } as any)
        .eq("id", visitId);

      setSession(data);
      onSessionEnd?.(data);

      if (tutorEmail && onNotifyTutor) {
        await onNotifyTutor(
          "Visita finalizada ✅",
          `A ${sitterConfig.sitterName} concluiu a visita de ${petName}. A história do pet está sendo gerada!`
        );
      }
      toast({ title: "Visita finalizada!", description: "Gerando história do pet com IA..." });
      onVisitEnded?.(visitId);
    } catch (err: any) {
      toast({
        title: "Erro ao finalizar",
        description: err.message || "Ative a localização e tente novamente.",
        variant: "destructive",
      });
    }
    setLoading(false);
  };

  if (session?.end_time) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <CheckCircle2 className="w-4 h-4 text-green-600" />
        Visita finalizada
      </div>
    );
  }

  if (session) {
    return (
      <Button
        variant="outline"
        className="rounded-xl gap-2 border-destructive/50 text-destructive hover:bg-destructive/10"
        onClick={handleEnd}
        disabled={loading}
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
        Finalizar visita
      </Button>
    );
  }

  return (
    <Button
      className="rounded-xl gap-2 bg-primary text-primary-foreground"
      onClick={handleStart}
      disabled={loading}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
      Iniciar visita
    </Button>
  );
}
