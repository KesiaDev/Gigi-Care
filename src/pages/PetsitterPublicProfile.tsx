/**
 * Perfil público da petsitter – /petsitter/:slug
 * Exibe foto, bio, cidade, país, avaliações, serviços e botão "Agendar visita"
 */
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Star, MapPin, MessageCircle, Instagram, Calendar } from "lucide-react";
import { getSitterBadges } from "@/utils/sitterBadges";

interface Petsitter {
  id: string;
  name: string;
  slug: string;
  city: string;
  country: string;
  bio: string;
  whatsapp: string;
  instagram: string;
  logo_url: string | null;
  plans?: { name: string; commission_percentage: number } | null;
}

interface Review {
  id: string;
  rating: number;
  comment: string;
  created_at: string;
}

const PetsitterPublicProfile = () => {
  const { slug } = useParams<{ slug: string }>();
  const [petsitter, setPetsitter] = useState<Petsitter | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [avgRating, setAvgRating] = useState<number | null>(null);
  const [completedVisits, setCompletedVisits] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    (async () => {
      const { data: ps, error: psErr } = await supabase
        .from("petsitters")
        .select("id, name, slug, city, country, bio, whatsapp, instagram, logo_url, plans(id, name, commission_percentage)")
        .eq("slug", slug)
        .maybeSingle();

      if (ps) {
        const plan = (ps as any).plans;
        if (plan && Array.isArray(plan)) (ps as any).plans = plan[0];
      }

      if (psErr || !ps) {
        setLoading(false);
        return;
      }
      setPetsitter(ps as Petsitter);

      const { data: revs } = await supabase
        .from("reviews")
        .select("id, rating, comment, created_at")
        .eq("petsitter_id", ps.id)
        .order("created_at", { ascending: false })
        .limit(20);

      setReviews((revs || []) as Review[]);
      if (revs?.length) {
        const avg = revs.reduce((s, r) => s + r.rating, 0) / revs.length;
        setAvgRating(Math.round(avg * 10) / 10);
      }
      const { count } = await supabase
        .from("visit_reports")
        .select("id", { count: "exact", head: true })
        .eq("petsitter_id", ps.id);
      setCompletedVisits(count ?? 0);
    })().finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 flex items-center justify-center min-h-[50vh]">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!petsitter) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 text-center py-16">
          <p className="text-4xl mb-4">🐾</p>
          <h1 className="font-heading font-bold text-foreground text-xl">Pet Sitter não encontrada</h1>
          <p className="text-muted-foreground text-sm mt-2">Este perfil não está disponível.</p>
          <Link to="/petsitters" className="text-primary font-heading font-semibold mt-4 inline-block hover:underline">
            Buscar pet sitters →
          </Link>
        </div>
      </div>
    );
  }

  const whatsappLink = petsitter.whatsapp
    ? `https://wa.me/${petsitter.whatsapp.replace(/\D/g, "")}`
    : "#";

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-16 px-4 max-w-3xl mx-auto">
        {/* Header - Large hero photo */}
        <div className="bg-card rounded-3xl shadow-soft overflow-hidden mb-6">
          <div className="h-56 sm:h-64 bg-teal-light relative">
            {petsitter.logo_url ? (
              <img src={petsitter.logo_url} alt={petsitter.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-6xl">🐾</div>
            )}
          </div>
          <div className="p-6">
            <h1 className="text-2xl font-heading font-bold text-foreground">{petsitter.name}</h1>
            {(petsitter.city || petsitter.country) && (
              <p className="text-muted-foreground text-sm mt-1 flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                {[petsitter.city, petsitter.country].filter(Boolean).join(", ")}
              </p>
            )}
            {avgRating !== null && (
              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="font-heading font-bold text-foreground">{avgRating}</span>
                </div>
                <span className="text-muted-foreground text-sm">({reviews.length} avaliações)</span>
              </div>
            )}
            {(() => {
              const badges = getSitterBadges(completedVisits, avgRating, reviews.length);
              const earned = badges.filter((b) => b.earned);
              if (earned.length === 0) return null;
              return (
                <div className="flex flex-wrap gap-2 mt-2">
                  {earned.map((b) => (
                    <span
                      key={b.id}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-primary/10 text-primary text-xs font-heading font-semibold"
                    >
                      {b.icon} {b.label}
                    </span>
                  ))}
                </div>
              );
            })()}
            <div className="flex flex-wrap gap-3 mt-3 pt-3 border-t border-border">
              <span className="text-xs text-muted-foreground">
                Current plan: <strong className="text-foreground">{petsitter.plans?.name || "Silver"}</strong>
              </span>
              <span className="text-xs text-muted-foreground">
                Commission: <strong className="text-foreground">{petsitter.plans?.commission_percentage ?? 15}%</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Bio */}
        {petsitter.bio && (
          <div className="bg-card rounded-2xl p-6 shadow-soft mb-6">
            <h2 className="text-lg font-heading font-bold text-foreground mb-3">Sobre</h2>
            <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap">{petsitter.bio}</p>
          </div>
        )}

        {/* Serviços */}
        <div className="bg-card rounded-2xl p-6 shadow-soft mb-6">
          <h2 className="text-lg font-heading font-bold text-foreground mb-3">Serviços</h2>
          <ul className="text-muted-foreground text-sm space-y-2">
            <li>• Visita domiciliar</li>
            <li>• Dog walk</li>
            <li>• Hospedagem (conforme disponibilidade)</li>
          </ul>
        </div>

        {/* Avaliações */}
        {reviews.length > 0 && (
          <div className="bg-card rounded-2xl p-6 shadow-soft mb-6">
            <h2 className="text-lg font-heading font-bold text-foreground mb-4">Avaliações</h2>
            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={r.id} className="border-b border-border pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center gap-2 mb-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i <= r.rating ? "fill-amber-400 text-amber-400" : "text-muted"}`}
                      />
                    ))}
                    <span className="text-xs text-muted-foreground">
                      {new Date(r.created_at).toLocaleDateString("pt-BR")}
                    </span>
                  </div>
                  {r.comment && <p className="text-sm text-muted-foreground">{r.comment}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link to={`/petsitter/${slug}/agendar`} className="flex-1">
            <Button className="w-full rounded-2xl font-heading font-bold gap-2 shadow-soft" size="lg">
              <Calendar className="w-4 h-4" />
              Agendar visita
            </Button>
          </Link>
          {petsitter.whatsapp && (
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="flex-1">
              <Button variant="outline" className="w-full rounded-xl font-heading font-bold gap-2" size="lg">
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </Button>
            </a>
          )}
          {petsitter.instagram && (
            <a href={petsitter.instagram} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="icon" className="rounded-xl">
                <Instagram className="w-4 h-4" />
              </Button>
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default PetsitterPublicProfile;
