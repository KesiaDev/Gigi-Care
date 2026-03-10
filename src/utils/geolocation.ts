/**
 * Geolocation – usa Capacitor no app nativo, navigator.geolocation no browser
 */
import { Capacitor } from "@capacitor/core";

export interface GeoPosition {
  latitude: number;
  longitude: number;
}

/** Retorna função para parar o rastreamento */
export type WatchPositionStop = () => void;

/**
 * Rastreia posição em tempo real (watchPosition).
 * Usa Capacitor no app nativo, navigator.geolocation no browser.
 */
export function watchPosition(
  onPosition: (pos: GeoPosition) => void,
  onError?: (err: GeolocationPositionError) => void
): WatchPositionStop {
  if (typeof window === "undefined") return () => {};

  if (Capacitor.isNativePlatform()) {
    let cancelled = false;
    let watchId: string | null = null;
    import("@capacitor/geolocation").then(({ Geolocation }) => {
      if (cancelled) return;
      Geolocation.watchPosition(
        { enableHighAccuracy: true },
        (pos, err) => {
          if (cancelled) return;
          if (err) onError?.(err as GeolocationPositionError);
          else onPosition({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        }
      ).then((id) => {
        watchId = id;
      });
    });
    return () => {
      cancelled = true;
      if (watchId) {
        import("@capacitor/geolocation").then(({ Geolocation }) =>
          Geolocation.clearWatch({ id: watchId! })
        );
      }
    };
  }

  if (!navigator.geolocation) {
    onError?.({
      code: 2,
      message: "Geolocalização não suportada",
      PERMISSION_DENIED: 1,
      POSITION_UNAVAILABLE: 2,
      TIMEOUT: 3,
    } as GeolocationPositionError);
    return () => {};
  }

  const id = navigator.geolocation.watchPosition(
    (pos) => onPosition({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
    (err) => onError?.(err),
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
  );
  return () => navigator.geolocation.clearWatch(id);
}

export async function getCurrentPosition(): Promise<GeoPosition> {
  if (Capacitor.isNativePlatform()) {
    const { Geolocation } = await import("@capacitor/geolocation");
    const pos = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    });
    return {
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude,
    };
  }
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocalização não suportada"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      (err) => reject(err),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  });
}
