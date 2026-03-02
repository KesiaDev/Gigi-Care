import { useState } from "react";
import { Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface VisitRatingProps {
  visitId: string;
  petId: string;
  tutorEmail: string;
  existingRating?: any;
  onRated: (rating: any) => void;
}

const VisitRating = ({ visitId, petId, tutorEmail, existingRating, onRated }: VisitRatingProps) => {
  const [rating, setRating] = useState(existingRating?.rating || 0);
  const [hover, setHover] = useState(0);
  const [feedback, setFeedback] = useState(existingRating?.feedback || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(!!existingRating);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (rating === 0) return;
    setSaving(true);
    try {
      const { data, error } = await supabase
        .from("visit_ratings")
        .upsert({ visit_id: visitId, pet_id: petId, tutor_email: tutorEmail, rating, feedback } as any, { onConflict: "visit_id" })
        .select()
        .single();
      if (error) throw error;
      setSaved(true);
      onRated(data);
      toast({ title: "Avaliação enviada! ⭐" });
    } catch (err: any) {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    }
    setSaving(false);
  };

  return (
    <div className="mt-2 space-y-2">
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => !saved && setRating(star)}
            onMouseEnter={() => !saved && setHover(star)}
            onMouseLeave={() => !saved && setHover(0)}
            className="transition-transform hover:scale-110"
            disabled={saved}
          >
            <Star
              className={`w-5 h-5 ${(hover || rating) >= star ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground"}`}
            />
          </button>
        ))}
        {saved && <span className="text-xs text-muted-foreground ml-2">Avaliado!</span>}
      </div>
      {!saved && rating > 0 && (
        <>
          <Textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Deixe um comentário (opcional)..."
            className="rounded-xl text-sm"
            rows={2}
          />
          <Button size="sm" className="rounded-xl" onClick={handleSubmit} disabled={saving}>
            {saving ? "Enviando..." : "Enviar avaliação"}
          </Button>
        </>
      )}
    </div>
  );
};

export default VisitRating;
