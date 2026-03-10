/**
 * OnTheWayTracker – Admin compartilha localização ao marcar "A caminho"
 * Mapa visível estilo iFood/Uber – tutor e admin veem a posição em tempo real
 */
import { useEffect, useRef, useState } from "react";
import { watchPosition } from "@/utils/geolocation";
import { liveWalkPositionService } from "@/services/supabaseService";
import { Button } from "@/components/ui/button";
import LiveWalkMap from "@/components/tutor/LiveWalkMap";
import sitterConfig from "@/config/sitter";
import { Footprints } from "lucide-react";

const POSITION_INTERVAL_MS = 3000;

// Rota simulada – caminhada de ~300m em Londrina, PR
const SIMULATED_PATH: { lat: number; lng: number }[] = [
  { lat: -23.3045, lng: -51.1696 },
  { lat: -23.3048, lng: -51.1696 },
  { lat: -23.3051, lng: -51.1697 },
  { lat: -23.3052, lng: -51.1700 },
  { lat: -23.3050, lng: -51.1703 },
  { lat: -23.3047, lng: -51.1702 },
  { lat: -23.3045, lng: -51.1699 },
  { lat: -23.3045, lng: -51.1696 },
];

interface OnTheWayTrackerProps {
  visitId: string;
  petsitterId: string;
  petName: string;
  sitterPhotoUrl?: string | null;
  sitterName?: string;
  destinationLat?: number | null;
  destinationLng?: number | null;
  petPhotoUrl?: string | null;
}

export default function OnTheWayTracker({
  visitId,
  petsitterId,
  petName,
  sitterPhotoUrl = null,
  sitterName = sitterConfig.sitterName,
    destinationLat,
    destinationLng,
    petPhotoUrl = null,
}: OnTheWayTrackerProps) {
  const [sharing, setSharing] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const simIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastPosRef = useRef<{ lat: number; lng: number } | null>(null);

  const startSharing = () => {
    setError(null);
    const stop = watchPosition(
      (pos) => {
        lastPosRef.current = { lat: pos.latitude, lng: pos.longitude };
        liveWalkPositionService.upsert(visitId, petsitterId, pos.latitude, pos.longitude).catch(() => {});
      },
      (err) => {
        const msg = err?.message || "";
        let friendly = "Não foi possível obter a localização.";
        if (msg.includes("network service") || msg.includes("Failed to query")) {
          friendly = "Serviço de localização indisponível (comum em desktop/localhost). Use «Simular caminhada» para testar.";
        } else if (err?.code === 1) {
          friendly = "Permissão de localização negada. Ative nas configurações do navegador.";
        } else if (err?.code === 2 || err?.code === 3) {
          friendly = "Localização indisponível. Use «Simular caminhada» para testar sem GPS.";
        }
        setError(friendly);
      }
    );
    stopRef.current = stop;
    intervalRef.current = setInterval(() => {
      const last = lastPosRef.current;
      if (last) {
        liveWalkPositionService.upsert(visitId, petsitterId, last.lat, last.lng).catch(() => {});
      }
    }, POSITION_INTERVAL_MS);
    setSharing(true);
  };

  const handleStop = () => {
    if (stopRef.current) {
      stopRef.current();
      stopRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (simIntervalRef.current) {
      clearInterval(simIntervalRef.current);
      simIntervalRef.current = null;
    }
    liveWalkPositionService.delete(visitId).catch(() => {});
    setSharing(false);
    setSimulating(false);
  };

  const handleSimulate = () => {
    if (stopRef.current) {
      stopRef.current();
      stopRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setError(null);
    setSimulating(true);
    setSharing(true);
    let i = 0;
    const sendNext = () => {
      const pt = SIMULATED_PATH[i % SIMULATED_PATH.length];
      liveWalkPositionService.upsert(visitId, petsitterId, pt.lat, pt.lng).catch(() => {});
      lastPosRef.current = pt;
      i++;
    };
    sendNext();
    simIntervalRef.current = setInterval(sendNext, 2200);
  };

  useEffect(() => {
    if (!simulating) startSharing();
    return () => {
      if (stopRef.current) stopRef.current();
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (simIntervalRef.current) clearInterval(simIntervalRef.current);
    };
  }, [simulating]);

  return (
    <div className="space-y-3 mt-4">
      {/* Mapa estilo iFood/Uber – sempre visível */}
      <LiveWalkMap
        visitId={visitId}
        petName={petName}
        sitterPhotoUrl={sitterPhotoUrl}
        sitterName={sitterName}
        isOnTheWay
        destinationLat={destinationLat ?? (simulating ? SIMULATED_PATH[4].lat : undefined)}
        destinationLng={destinationLng ?? (simulating ? SIMULATED_PATH[4].lng : undefined)}
        petPhotoUrl={petPhotoUrl}
      />

      {/* Barra de status + ações */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-500 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-600" />
          </span>
          <span className="text-sm font-heading font-semibold text-blue-800 dark:text-blue-200">
            {simulating ? `Simulando caminhada até ${petName}...` : sharing ? `Sua localização visível – indo até ${petName}` : "Parado"}
          </span>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl gap-1.5 border-amber-300 text-amber-700 hover:bg-amber-50 shrink-0"
            onClick={handleSimulate}
            disabled={simulating}
          >
            <Footprints className="w-4 h-4" /> Simular caminhada
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl border-blue-300 text-blue-700 hover:bg-blue-100 shrink-0"
            onClick={handleStop}
          >
            Parar
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
          <p className="text-sm text-amber-800 dark:text-amber-200 font-heading font-medium">{error}</p>
          <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
            No celular com GPS ativado e permissão concedida, a localização funciona normalmente. Em produção (HTTPS) também costuma funcionar.
          </p>
        </div>
      )}
    </div>
  );
}
