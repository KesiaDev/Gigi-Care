/**
 * LiveWalkMap – Mapa em tempo real estilo Uber
 * Mostra a posição da pet sitter indo ao encontro do pet ou durante o passeio
 * Design moderno com foto da Gigi e marcador de destino
 */
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { supabase } from "@/integrations/supabase/client";
import { Navigation } from "lucide-react";
import sitterConfig from "@/config/sitter";

// Fix Leaflet default icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Tiles modernos e limpos (Stadia Alidade Smooth - gratuito)
const TILE_URL = "https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}.png";

interface LiveWalkMapProps {
  visitId: string;
  petName: string;
  /** Foto da pet sitter para o marcador (URL) */
  sitterPhotoUrl?: string | null;
  /** Nome da pet sitter */
  sitterName?: string;
  /** true = "a caminho" (indo até a casa do pet), false = passeio em andamento */
  isOnTheWay?: boolean;
  initialLat?: number;
  initialLng?: number;
  /** Endereço do pet (casa) - mostra marcador de destino no mapa */
  destinationLat?: number | null;
  destinationLng?: number | null;
  /** Foto do pet cadastrado – exibida no marcador de destino */
  petPhotoUrl?: string | null;
  className?: string;
}

function createSitterMarkerIcon(photoUrl: string | null): L.DivIcon {
  const escaped = photoUrl
    ? photoUrl.replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    : "";
  const html = photoUrl
    ? `<div class="live-sitter-marker" style="
        width: 48px; height: 48px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 4px 16px rgba(0,0,0,0.25), 0 0 0 2px hsl(var(--primary));
        overflow: hidden;
        animation: sitter-pulse 2s ease-in-out infinite;
      ">
        <img src="${escaped}" alt="" style="width:100%;height:100%;object-fit:cover;" />
      </div>`
    : `<div class="live-sitter-marker" style="
        width: 48px; height: 48px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 4px 16px rgba(0,0,0,0.25), 0 0 0 2px hsl(var(--primary));
        background: linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary) / 0.7));
        animation: sitter-pulse 2s ease-in-out infinite;
      ">
        <span style="font-size:24px;line-height:48px;color:white;">🐾</span>
      </div>`;
  return L.divIcon({
    className: "live-walk-marker-sitter",
    html,
    iconSize: [48, 48],
    iconAnchor: [24, 24],
  });
}

function createPetMarkerIcon(photoUrl: string | null): L.DivIcon {
  const escaped = photoUrl
    ? photoUrl.replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    : "";
  const html = photoUrl
    ? `<div style="
        width: 40px; height: 40px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        overflow: hidden;
      ">
        <img src="${escaped}" alt="" style="width:100%;height:100%;object-fit:cover;" />
      </div>`
    : `<div style="
        width: 40px; height: 40px;
        border-radius: 50%;
        background: linear-gradient(135deg, #22c55e, #16a34a);
        border: 3px solid white;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        display: flex; align-items: center; justify-content: center;
        font-size: 18px;
      ">🏠</div>`;
  return L.divIcon({
    className: "live-walk-marker-pet",
    html,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });
}

export default function LiveWalkMap({
  visitId,
  petName,
  sitterPhotoUrl = null,
  sitterName = sitterConfig.sitterName,
  isOnTheWay = false,
  initialLat,
  initialLng,
  destinationLat,
  destinationLng,
  petPhotoUrl = null,
  className = "",
}: LiveWalkMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const destMarkerRef = useRef<L.Marker | null>(null);
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(
    initialLat != null && initialLng != null ? { lat: initialLat, lng: initialLng } : null
  );
  const [loading, setLoading] = useState(true);

  const hasDestination = destinationLat != null && destinationLng != null;

  useEffect(() => {
    if (!mapRef.current) return;

    const lat = position?.lat ?? initialLat ?? destinationLat ?? -23.55;
    const lng = position?.lng ?? initialLng ?? destinationLng ?? -46.63;

    const map = L.map(mapRef.current, {
      center: [lat, lng],
      zoom: 15,
      zoomControl: true,
      scrollWheelZoom: true,
    });
    mapInstanceRef.current = map;

    L.tileLayer(TILE_URL, {
      attribution: "© Stadia Maps",
      maxZoom: 20,
    }).addTo(map);

    const sitterIcon = createSitterMarkerIcon(sitterPhotoUrl);
    const marker = L.marker([lat, lng], { icon: sitterIcon }).addTo(map);
    markerRef.current = marker;

    if (hasDestination) {
      const destIcon = createPetMarkerIcon(petPhotoUrl);
      const destM = L.marker([destinationLat!, destinationLng!], { icon: destIcon }).addTo(map);
      destMarkerRef.current = destM;
      const bounds = L.latLngBounds([marker.getLatLng(), destM.getLatLng()]);
      map.fitBounds(bounds.pad(0.15));
    }

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
      destMarkerRef.current = null;
    };
  }, [hasDestination, sitterPhotoUrl, petPhotoUrl]);

  useEffect(() => {
    const fetchInitial = async () => {
      const { data } = await supabase
        .from("live_walk_positions")
        .select("latitude, longitude")
        .eq("visit_id", visitId)
        .maybeSingle();
      if (data) {
        const lat = Number(data.latitude);
        const lng = Number(data.longitude);
        setPosition({ lat, lng });
        if (mapInstanceRef.current && markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
          mapInstanceRef.current.setView([lat, lng], 16);
        }
      }
      setLoading(false);
    };
    fetchInitial();

    const channel = supabase
      .channel(`live_walk_${visitId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "live_walk_positions",
          filter: `visit_id=eq.${visitId}`,
        },
        (payload) => {
          const newRow = payload.new as { latitude: number; longitude: number };
          if (newRow?.latitude != null && newRow?.longitude != null) {
            const lat = Number(newRow.latitude);
            const lng = Number(newRow.longitude);
            setPosition({ lat, lng });
            if (markerRef.current) {
              markerRef.current.setLatLng([lat, lng]);
            }
            if (mapInstanceRef.current) {
              mapInstanceRef.current.setView([lat, lng], 16);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [visitId]);

  useEffect(() => {
    if (position && markerRef.current) {
      markerRef.current.setLatLng([position.lat, position.lng]);
    }
    if (position && mapInstanceRef.current) {
      mapInstanceRef.current.setView([position.lat, position.lng], 16);
    }
  }, [position]);

  const title = isOnTheWay
    ? `${sitterName} está a caminho! Indo até o encontro com ${petName}`
    : `Acompanhando passeio de ${petName} ao vivo`;

  return (
    <div className={`rounded-2xl overflow-hidden border border-border/50 shadow-lg ${className}`}>
      {/* Header premium com gradiente */}
      <div className="bg-gradient-to-r from-primary/90 via-primary to-primary/80 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
            <Navigation className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-white font-heading font-bold text-sm leading-tight">{title}</p>
            <p className="text-white/90 text-xs flex items-center gap-1.5 mt-0.5">
              <span className="inline-block w-2 h-2 rounded-full bg-white animate-pulse" />
              {loading && !position ? "Aguardando localização..." : "Ao vivo"}
            </p>
          </div>
        </div>
      </div>

      {/* Mapa */}
      <div className="relative">
        <div ref={mapRef} className="w-full h-[320px]" />
        {/* Overlay de loading sutil */}
        {loading && !position && (
          <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
            <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>
    </div>
  );
}
