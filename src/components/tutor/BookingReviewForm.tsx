/**
 * Formulário para avaliar visita concluída (booking)
 */
import { useState } from "react";
import { Star, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface BookingReviewFormProps {
  booking: { id: string; date: string; time?: string };
  petsitterName: string;
  petName: string;
  onSubmit: (rating: number, comment: string) => Promise<void>;
  loading?: boolean;
}

const BookingReviewForm = ({ booking, petsitterName, petName, onSubmit, loading }: BookingReviewFormProps) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(rating, comment);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-background rounded-xl p-4 border border-border space-y-3">
      <p className="text-sm text-foreground font-heading font-semibold">
        {petName} com {petsitterName} • {new Date(booking.date).toLocaleDateString("pt-BR")} {booking.time ? `às ${booking.time}` : ""}
      </p>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => setRating(i)}
            className="p-0.5 hover:scale-110 transition-transform"
          >
            <Star
              className={`w-6 h-6 ${i <= rating ? "fill-amber-400 text-amber-400" : "text-muted"}`}
            />
          </button>
        ))}
      </div>
      <Textarea
        placeholder="Conte como foi a visita (opcional)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={2}
        className="rounded-xl text-sm"
      />
      <Button type="submit" size="sm" disabled={loading} className="rounded-xl gap-2">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
        Enviar avaliação
      </Button>
    </form>
  );
};

export default BookingReviewForm;
