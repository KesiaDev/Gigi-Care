/**
 * WalkTracker – Iniciar/Finalizar caminhada com rastreamento GPS
 * Salva pontos em walk_tracks com otimização (dist > 5m ou tempo > 5s)
 */
import { useState, useRef, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Footprints, Loader2, Square } from "lucide-react";
import { watchPosition } from "@/utils/geolocation";
import { totalDistance } from "@/utils/haversine";
import { walkTracksService, visitEventsService, liveWalkPositionService } from "@/services/supabaseService";
import { useToast } from "@/hooks/use-toast";

const MIN_DISTANCE_M = 0.005; // ~5 metros em graus (aproximado)
const MIN_INTERVAL_MS = 5000; // 5 segundos
const LIVE_POSITION_INTERVAL_MS = 3000; // 3s para broadcast em tempo real (estilo Uber)

interface WalkTrackerProps {
  visitId: string;
  petsitterId: string;
  onWalkStart?: () => void;
  onWalkEnd?: (distanceKm: number, durationMin: number) => void;
}

export default function WalkTracker({
  visitId,
  petsitterId,
  onWalkStart,
  onWalkEnd,
}: WalkTrackerProps) {
  const [tracking, setTracking] = useState(false);
  const [loading, setLoading] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const liveIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastPointRef = useRef<{ lat: number; lng: number; ts: number } | null>(null);
  const startTimeRef = useRef<number>(0);
  const { toast } = useToast();
  const { t } = useTranslation();

  const shouldSavePoint = useCallback((lat: number, lng: number): boolean => {
    const now = Date.now();
    const last = lastPointRef.current;
    if (!last) return true;
    const dist = Math.sqrt(
      Math.pow(lat - last.lat, 2) + Math.pow(lng - last.lng, 2)
    );
    const timeDiff = now - last.ts;
    return dist >= MIN_DISTANCE_M || timeDiff >= MIN_INTERVAL_MS;
  }, []);

  const handleStart = () => {
    if (typeof window !== "undefined" && !window.confirm(t("permission_location_rationale"))) return;
    setLoading(true);
    startTimeRef.current = Date.now();
    lastPointRef.current = null;

    visitEventsService
      .create({
        visit_id: visitId,
        petsitter_id: petsitterId,
        event_type: "walk_start",
        description: "Caminhada iniciada",
      })
      .then(() => {
        setTracking(true);
        onWalkStart?.();
        toast({ title: t("walk_started_toast"), description: t("tracking_route") });

        const stop = watchPosition(
          (pos) => {
            lastPointRef.current = { lat: pos.latitude, lng: pos.longitude, ts: Date.now() };
            if (shouldSavePoint(pos.latitude, pos.longitude)) {
              walkTracksService.insert(visitId, petsitterId, pos.latitude, pos.longitude).catch(() => {});
            }
          },
          (err) => {
            toast({
              title: t("location_error"),
              description: err.message,
              variant: "destructive",
            });
          }
        );
        stopRef.current = stop;
        liveIntervalRef.current = setInterval(() => {
          const last = lastPointRef.current;
          if (last) {
            liveWalkPositionService.upsert(visitId, petsitterId, last.lat, last.lng).catch(() => {});
          }
        }, LIVE_POSITION_INTERVAL_MS);
      })
      .catch((err: any) => {
        toast({ title: "Erro", description: err.message, variant: "destructive" });
      })
      .finally(() => setLoading(false));
  };

  const handleEnd = async () => {
    if (!stopRef.current) return;
    stopRef.current();
    stopRef.current = null;
    if (liveIntervalRef.current) {
      clearInterval(liveIntervalRef.current);
      liveIntervalRef.current = null;
    }
    setTracking(false);
    setLoading(true);

    try {
      await liveWalkPositionService.delete(visitId);
      const tracks = await walkTracksService.listByVisit(visitId);
      const points = tracks.map((t) => ({
        latitude: Number(t.latitude),
        longitude: Number(t.longitude),
      }));
      const distanceKm = totalDistance(points);
      const durationMin = Math.round((Date.now() - startTimeRef.current) / 60000);

      const desc =
        points.length >= 2
          ? `Passeio de ${distanceKm < 0.1 ? "< 100 m" : `${distanceKm.toFixed(1)} km`} em ${durationMin} min`
          : "Passeio realizado";

      await visitEventsService.create({
        visit_id: visitId,
        petsitter_id: petsitterId,
        event_type: "walk_end",
        description: desc,
      });

      await visitEventsService.create({
        visit_id: visitId,
        petsitter_id: petsitterId,
        event_type: "walk",
        description: desc,
      });

      onWalkEnd?.(distanceKm, durationMin);
      toast({ title: "Caminhada finalizada", description: desc });
    } catch (err: any) {
      toast({ title: "Erro ao finalizar", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (tracking) {
    return (
      <Button
        variant="outline"
        size="sm"
        className="rounded-xl gap-1.5 text-xs min-h-[44px] border-green-300 text-green-700 hover:bg-green-50"
        onClick={handleEnd}
        disabled={loading}
      >
        {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Square className="w-3.5 h-3.5" />}
        {t("end_walk")}
      </Button>
    );
  }

  return (
    <Button
      variant="outline"
      size="sm"
      className="rounded-xl gap-1.5 text-xs min-h-[44px]"
      onClick={handleStart}
      disabled={loading}
    >
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Footprints className="w-3.5 h-3.5" />}
      {t("start_walk")}
    </Button>
  );
}
