/**
 * PetStoryViewer – Visualização em slides estilo story da visita do pet
 */
import { useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight, Share2, MapPin, Camera, FileText, PawPrint } from "lucide-react";
import { Button } from "@/components/ui/button";
import WalkMap from "@/components/admin/WalkMap";
import type { PetStoryData } from "@/services/petStoryService";

interface PetStoryViewerProps {
  story: { id: string; story_data: PetStoryData; share_token?: string };
  onShare?: () => void;
  className?: string;
}

export default function PetStoryViewer({ story, onShare, className = "" }: PetStoryViewerProps) {
  const { t } = useTranslation();
  const data = story.story_data as PetStoryData;
  const [slideIndex, setSlideIndex] = useState(0);

  const slides: { id: string; render: () => React.ReactNode }[] = [];

  // Slide 1: Pet + início da visita
  slides.push({
    id: "intro",
    render: () => (
      <div className="flex flex-col items-center justify-center min-h-[280px] p-6 bg-gradient-to-b from-primary/10 to-background rounded-2xl border border-border">
        <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-primary/30 shadow-lg mb-4">
          {data.pet_photo_url ? (
            <img src={data.pet_photo_url} alt={data.pet_name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl bg-primary/10">🐾</div>
          )}
        </div>
        <h2 className="font-heading font-bold text-foreground text-xl">{data.pet_name}</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Visita em {new Date(data.visit_date + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" })}
        </p>
        {data.duration && (
          <p className="text-xs text-primary font-heading font-semibold mt-2 flex items-center gap-1">
            <PawPrint className="w-3.5 h-3.5" /> {data.duration}
          </p>
        )}
      </div>
    ),
  });

  // Slide 2: Fotos da visita
  if (data.photos && data.photos.length > 0) {
    slides.push({
      id: "photos",
      render: () => (
        <div className="rounded-2xl border border-border overflow-hidden bg-background">
          <div className="px-4 py-2 border-b border-border flex items-center gap-2">
            <Camera className="w-4 h-4 text-primary" />
            <span className="text-sm font-heading font-bold text-foreground">{t("visit_photos")}</span>
          </div>
          <div className="grid grid-cols-2 gap-1 p-2 max-h-[320px] overflow-y-auto">
            {data.photos.map((p) => (
              <div key={p.id} className="aspect-square rounded-lg overflow-hidden">
                <img src={p.photo_url} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      ),
    });
  }

  // Slide 3: Mapa da caminhada
  if (data.walk_tracks && data.walk_tracks.length >= 2) {
    slides.push({
      id: "map",
      render: () => (
        <div className="rounded-2xl border border-border overflow-hidden bg-background">
          <div className="px-4 py-2 border-b border-border flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            <span className="text-sm font-heading font-bold text-foreground">{t("walk_map")}</span>
            {data.walk_distance && (
              <span className="text-xs text-muted-foreground ml-auto">{data.walk_distance}</span>
            )}
          </div>
          <div className="p-2">
            <WalkMap tracks={data.walk_tracks} className="rounded-xl" />
          </div>
        </div>
      ),
    });
  }

  // Slide 4: Resumo da IA
  if (data.ai_summary) {
    slides.push({
      id: "summary",
      render: () => (
        <div className="rounded-2xl border border-border overflow-hidden bg-primary/5">
          <div className="px-4 py-2 border-b border-primary/20 flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            <span className="text-sm font-heading font-bold text-primary">✨ {t("visit_report")}</span>
          </div>
          <div className="p-4">
            <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{data.ai_summary}</p>
          </div>
        </div>
      ),
    });
  }

  // Slide 5: Mensagem final
  slides.push({
    id: "end",
    render: () => (
      <div className="flex flex-col items-center justify-center min-h-[200px] p-6 bg-gradient-to-b from-primary/5 to-background rounded-2xl border border-border">
        <span className="text-5xl mb-3">🐶</span>
        <p className="font-heading font-bold text-foreground text-lg text-center">
          {data.pet_name} teve um ótimo dia hoje!
        </p>
        <p className="text-sm text-muted-foreground mt-2">{t("thanks_gigicare")}</p>
      </div>
    ),
  });

  const goPrev = useCallback(() => {
    setSlideIndex((i) => Math.max(0, i - 1));
  }, []);

  const goNext = useCallback(() => {
    setSlideIndex((i) => Math.min(slides.length - 1, i + 1));
  }, []);

  return (
    <div className={className}>
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl" onClick={goPrev} disabled={slideIndex === 0}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <span className="text-xs text-muted-foreground font-medium">
            {slideIndex + 1} / {slides.length}
          </span>
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl" onClick={goNext} disabled={slideIndex === slides.length - 1}>
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
        {onShare && story.share_token && (
          <Button variant="outline" size="sm" className="rounded-xl gap-1.5" onClick={onShare}>
            <Share2 className="w-4 h-4" /> {t("share")}
          </Button>
        )}
      </div>

      <div className="min-h-[200px]">{slides[slideIndex]?.render()}</div>

      {/* Dots indicator */}
      <div className="flex justify-center gap-1.5 mt-3">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setSlideIndex(i)}
            className={`w-2 h-2 rounded-full transition-colors ${
              i === slideIndex ? "bg-primary" : "bg-muted-foreground/30"
            }`}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
