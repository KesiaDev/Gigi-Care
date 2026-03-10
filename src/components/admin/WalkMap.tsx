/**
 * WalkMap – Mapa Leaflet com trajeto da caminhada
 * Exibe linha do percurso, ponto inicial e final
 */
import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { totalDistance } from "@/utils/haversine";

// Fix Leaflet default icon (webpack)
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

interface WalkMapProps {
  tracks: Array<{ latitude: number | string; longitude: number | string; timestamp?: string }>;
  distanceKm?: number;
  durationMin?: number;
  className?: string;
}

export default function WalkMap({
  tracks,
  distanceKm,
  durationMin,
  className = "",
}: WalkMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || tracks.length === 0) return;

    const points = tracks.map((t) => ({
      lat: Number(t.latitude),
      lng: Number(t.longitude),
    }));

    const map = L.map(mapRef.current, {
      center: [points[0].lat, points[0].lng],
      zoom: 15,
      zoomControl: true,
    });
    mapInstanceRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap",
    }).addTo(map);

    const latlngs: [number, number][] = points.map((p) => [p.lat, p.lng]);
    const polyline = L.polyline(latlngs, {
      color: "hsl(var(--primary))",
      weight: 5,
      opacity: 0.8,
    }).addTo(map);
    map.fitBounds(polyline.getBounds(), { padding: [20, 20] });

    // Marcador início (verde)
    L.marker([points[0].lat, points[0].lng], {
      icon: L.divIcon({
        className: "walk-marker-start",
        html: '<div style="width:16px;height:16px;border-radius:50%;background:#22c55e;border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.3)"></div>',
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      }),
    }).addTo(map);

    // Marcador fim (vermelho)
    if (points.length > 1) {
      L.marker([points[points.length - 1].lat, points[points.length - 1].lng], {
        icon: L.divIcon({
          className: "walk-marker-end",
          html: '<div style="width:16px;height:16px;border-radius:50%;background:#ef4444;border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.3)"></div>',
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        }),
      }).addTo(map);
    }

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [tracks]);

  const dist = distanceKm ?? (tracks.length >= 2 ? totalDistance(tracks.map((t) => ({ latitude: Number(t.latitude), longitude: Number(t.longitude) }))) : 0);
  const dur = durationMin ?? 0;

  return (
    <div className={`relative ${className}`}>
      <div ref={mapRef} className="w-full h-[200px] rounded-xl border border-border overflow-hidden" />
      {(dist > 0 || dur > 0) && (
        <div className="absolute bottom-3 left-3 right-3 flex gap-2">
          <div className="flex-1 bg-card/95 backdrop-blur-sm rounded-xl px-4 py-3 border border-border/50 shadow-lg">
            <p className="text-[10px] font-heading font-semibold text-muted-foreground uppercase tracking-wide">Distância</p>
            <p className="text-lg font-heading font-bold text-foreground">{dist < 0.1 ? "< 100 m" : `${dist.toFixed(1)} km`}</p>
          </div>
          {dur > 0 && (
            <div className="flex-1 bg-card/95 backdrop-blur-sm rounded-xl px-4 py-3 border border-border/50 shadow-lg">
              <p className="text-[10px] font-heading font-semibold text-muted-foreground uppercase tracking-wide">Tempo</p>
              <p className="text-lg font-heading font-bold text-foreground">{dur} min</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
