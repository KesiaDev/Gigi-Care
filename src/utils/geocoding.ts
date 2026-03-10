/**
 * Geocoding – Nominatim (OpenStreetMap) – gratuito, sem API key
 * Busca de endereço e reverse geocoding
 */

const NOMINATIM_URL = "https://nominatim.openstreetmap.org";
const UA = "GigiCarePetSitter/1.0";

async function fetchNominatim<T>(path: string, params: Record<string, string>): Promise<T> {
  const url = new URL(path, NOMINATIM_URL);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString(), {
    headers: { "User-Agent": UA },
  });
  if (!res.ok) throw new Error("Erro ao buscar endereço");
  return res.json();
}

export interface GeoResult {
  address: string;
  latitude: number;
  longitude: number;
}

/** Busca endereços por texto (autocomplete) */
export async function searchAddress(query: string): Promise<GeoResult[]> {
  if (!query || query.trim().length < 3) return [];
  const data = await fetchNominatim<any[]>("/search", {
    format: "json",
    q: query.trim(),
    limit: "5",
    addressdetails: "0",
    "accept-language": "pt-BR",
  });
  if (!Array.isArray(data)) return [];
  return data.map((r: any) => ({
    address: r.display_name || "",
    latitude: parseFloat(r.lat),
    longitude: parseFloat(r.lon),
  }));
}

/** Reverse: coordenadas → endereço */
export async function reverseGeocode(lat: number, lng: number): Promise<GeoResult> {
  const data = await fetchNominatim<any>("/reverse", {
    format: "json",
    lat: String(lat),
    lon: String(lng),
    zoom: "18",
    "accept-language": "pt-BR",
  });
  return {
    address: data.display_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
    latitude: lat,
    longitude: lng,
  };
}
