/**
 * Busca de Pet Sitters – /petsitters
 * Busca por proximidade, filtro por cidade, ordenação por avaliação
 */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, MapPin, Star, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getSitterBadges } from "@/utils/sitterBadges";

interface PetsitterCard {
  id: string;
  name: string;
  slug: string;
  city: string;
  country: string;
  bio: string;
  logo_url: string | null;
  avg_rating: number | null;
  review_count: number;
  completed_visits?: number;
  plan_name?: string | null;
}

function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const PetsittersSearch = () => {
  const [petsitters, setPetsitters] = useState<PetsitterCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [cityFilter, setCityFilter] = useState("");
  const [sortBy, setSortBy] = useState<"rating" | "name" | "distance">("rating");
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  const requestLocation = () => {
    setLocationError(null);
    if (!navigator.geolocation) {
      setLocationError("Geolocalização não suportada");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setLocationError("Não foi possível obter sua localização"),
      { enableHighAccuracy: true }
    );
  };

  useEffect(() => {
    (async () => {
      let q = supabase
        .from("petsitters")
        .select("id, name, slug, city, country, bio, logo_url, latitude, longitude, plans(name)");

      if (cityFilter.trim()) {
        q = q.ilike("city", `%${cityFilter.trim()}%`);
      }

      const { data: list, error } = await q;

      if (error) {
        setLoading(false);
        return;
      }

      const withReviews = await Promise.all(
        (list || []).map(async (ps: any) => {
          const [{ data: revs }, { count: completedCount }] = await Promise.all([
            supabase.from("reviews").select("rating").eq("petsitter_id", ps.id),
            supabase.from("visit_reports").select("id", { count: "exact", head: true }).eq("petsitter_id", ps.id),
          ]);
          const ratings = (revs || []).map((r: any) => r.rating);
          const avg = ratings.length ? ratings.reduce((a: number, b: number) => a + b, 0) / ratings.length : null;
          const planName = ps.plans?.name ?? (Array.isArray(ps.plans) ? ps.plans[0]?.name : null);
          return {
            ...ps,
            plan_name: planName,
            avg_rating: avg ? Math.round(avg * 10) / 10 : null,
            review_count: ratings.length,
            completed_visits: completedCount ?? 0,
          } as PetsitterCard & { latitude?: number; longitude?: number; completed_visits?: number };
        })
      );

      if (sortBy === "rating") {
        withReviews.sort((a, b) => {
          const aBlack = (a as any).plan_name?.toLowerCase() === "black" ? 1 : 0;
          const bBlack = (b as any).plan_name?.toLowerCase() === "black" ? 1 : 0;
          if (bBlack !== aBlack) return bBlack - aBlack;
          return (b.avg_rating ?? 0) - (a.avg_rating ?? 0);
        });
      } else if (sortBy === "name") {
        withReviews.sort((a, b) => {
          const aBlack = (a as any).plan_name?.toLowerCase() === "black" ? 1 : 0;
          const bBlack = (b as any).plan_name?.toLowerCase() === "black" ? 1 : 0;
          if (bBlack !== aBlack) return bBlack - aBlack;
          return a.name.localeCompare(b.name);
        });
      } else if (sortBy === "distance" && userLocation) {
        withReviews.sort((a, b) => {
          const aBlack = (a as any).plan_name?.toLowerCase() === "black" ? 1 : 0;
          const bBlack = (b as any).plan_name?.toLowerCase() === "black" ? 1 : 0;
          if (bBlack !== aBlack) return bBlack - aBlack;
          const distA = a.latitude != null && a.longitude != null
            ? haversineDistance(userLocation.lat, userLocation.lng, a.latitude, a.longitude)
            : Infinity;
          const distB = b.latitude != null && b.longitude != null
            ? haversineDistance(userLocation.lat, userLocation.lng, b.latitude, b.longitude)
            : Infinity;
          return distA - distB;
        });
      }

      setPetsitters(withReviews);
    })().finally(() => setLoading(false));
  }, [cityFilter, sortBy, userLocation]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-16 px-4 max-w-4xl mx-auto">
        <h1 className="text-2xl font-heading font-bold text-foreground mb-2">
          Encontre Pet Sitters
        </h1>
        <p className="text-muted-foreground text-sm mb-6">
          Busque por cidade, ordene por avaliação ou encontre pet sitters perto de você
        </p>
        {locationError && (
          <p className="text-destructive text-sm mb-2">{locationError}</p>
        )}

        {/* Filtros */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Filtrar por cidade"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="pl-10 rounded-xl"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={sortBy === "rating" ? "default" : "outline"}
              size="sm"
              className="rounded-xl gap-1.5"
              onClick={() => setSortBy("rating")}
            >
              <Star className="w-4 h-4" />
              Avaliação
            </Button>
            <Button
              variant={sortBy === "name" ? "default" : "outline"}
              size="sm"
              className="rounded-xl gap-1.5"
              onClick={() => setSortBy("name")}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Nome
            </Button>
            <Button
              variant={sortBy === "distance" ? "default" : "outline"}
              size="sm"
              className="rounded-xl gap-1.5"
              onClick={() => {
                requestLocation();
                setSortBy("distance");
              }}
            >
              <MapPin className="w-4 h-4" />
              Perto de mim
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-card rounded-2xl h-48 animate-pulse" />
            ))}
          </div>
        ) : petsitters.length === 0 ? (
          <div className="bg-card rounded-2xl p-12 text-center">
            <Search className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="font-heading font-semibold text-foreground">Nenhum pet sitter encontrado</p>
            <p className="text-muted-foreground text-sm mt-1">
              Tente outro filtro ou cadastre-se como pet sitter
            </p>
            <Link to="/onboarding" className="text-primary font-heading font-semibold mt-3 inline-block hover:underline">
              Quero ser Pet Sitter
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {petsitters.map((ps) => (
              <Link
                key={ps.id}
                to={`/petsitter/${ps.slug}`}
                className="bg-card rounded-2xl overflow-hidden shadow-soft hover:shadow-soft-lg transition-all duration-300 border border-border/50"
              >
                <div className="h-40 bg-teal-light">
                  {ps.logo_url ? (
                    <img src={ps.logo_url} alt={ps.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl">🐾</div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-heading font-bold text-foreground truncate">{ps.name}</h3>
                    {ps.plan_name?.toLowerCase() === "black" && (
                      <Badge variant="secondary" className="rounded-lg text-[10px] font-heading font-semibold">Destaque</Badge>
                    )}
                  </div>
                  {(ps.city || ps.country) && (
                    <p className="text-muted-foreground text-xs mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {[ps.city, ps.country].filter(Boolean).join(", ")}
                    </p>
                  )}
                  {ps.avg_rating !== null && (
                    <div className="flex items-center gap-1 mt-2">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <span className="text-sm font-heading font-semibold">{ps.avg_rating}</span>
                      <span className="text-xs text-muted-foreground">({ps.review_count})</span>
                    </div>
                  )}
                  {(() => {
                    const badges = getSitterBadges(ps.completed_visits ?? 0, ps.avg_rating ?? null, ps.review_count);
                    const earned = badges.filter((b) => b.earned);
                    if (earned.length === 0) return null;
                    return (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {earned.map((b) => (
                          <span
                            key={b.id}
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-heading font-semibold"
                          >
                            {b.icon} {b.label}
                          </span>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PetsittersSearch;
