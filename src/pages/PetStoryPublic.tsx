/**
 * PetStoryPublic – Página pública para visualizar história compartilhada
 * Acessível via /story/:token sem autenticação
 */
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import PetStoryViewer from "@/components/tutor/PetStoryViewer";
import { petStoryService } from "@/services/petStoryService";
import { useToast } from "@/hooks/use-toast";

export default function PetStoryPublic() {
  const { token } = useParams<{ token: string }>();
  const [story, setStory] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!token) {
      setError("Link inválido");
      setLoading(false);
      return;
    }
    petStoryService
      .getByShareToken(token)
      .then(setStory)
      .catch(() => setError("História não encontrada"))
      .finally(() => setLoading(false));
  }, [token]);

  const handleShare = () => {
    const url = `${window.location.origin}/story/${token}`;
    navigator.clipboard.writeText(url);
    toast({ title: "Link copiado!", description: "Compartilhe com sua família." });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !story) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        <span className="text-5xl mb-4">🐾</span>
        <h1 className="font-heading font-bold text-foreground text-xl text-center">{error || "História não encontrada"}</h1>
        <p className="text-sm text-muted-foreground mt-2 text-center">O link pode ter expirado ou ser inválido.</p>
        <Link to="/" className="mt-6">
          <Button variant="outline" className="rounded-xl gap-2">
            <ArrowLeft className="w-4 h-4" /> Voltar ao início
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/tutor" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-heading font-bold text-foreground text-sm">Pet Story</h1>
          <Button variant="ghost" size="icon" className="rounded-xl" onClick={handleShare}>
            <Share2 className="w-5 h-5" />
          </Button>
        </div>
      </header>
      <main className="max-w-2xl mx-auto px-4 py-6">
        <PetStoryViewer
          story={story}
          onShare={handleShare}
        />
      </main>
    </div>
  );
}
