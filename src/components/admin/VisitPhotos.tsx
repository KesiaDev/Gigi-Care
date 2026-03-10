import { useState, useRef } from "react";
import { Camera, X, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { storageService } from "@/services/supabaseService";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

interface VisitPhotosProps {
  visitId: string;
  petId: string;
  photos: any[];
  onPhotosChange: (photos: any[]) => void;
  readOnly?: boolean;
}

const VisitPhotos = ({ visitId, petId, photos, onPhotosChange, readOnly = false }: VisitPhotosProps) => {
  const [uploading, setUploading] = useState(false);
  const [fullscreenIndex, setFullscreenIndex] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const photoUrl = await storageService.uploadPhoto(file);
        const { data, error } = await supabase
          .from("visit_photos")
          .insert({ visit_id: visitId, pet_id: petId, photo_url: photoUrl } as any)
          .select()
          .single();
        if (error) throw error;
        onPhotosChange([...photos, data]);
      }
      toast({ title: "Fotos enviadas! 📸" });
    } catch (err: any) {
      toast({ title: "Erro ao enviar foto", description: err.message, variant: "destructive" });
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-heading font-semibold text-muted-foreground">📸 Fotos da visita</p>
        {!readOnly && (
          <Button variant="outline" size="sm" className="rounded-xl gap-1.5 text-xs" onClick={() => fileRef.current?.click()} disabled={uploading}>
            {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Camera className="w-3 h-3" />}
            {uploading ? "Enviando..." : "Adicionar"}
          </Button>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} />
      {photos.length > 0 && (
        <>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {photos.map((photo: any, idx: number) => (
              <button
                key={photo.id}
                type="button"
                className="relative group aspect-square rounded-xl overflow-hidden border border-border focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-transform active:scale-[0.98]"
                onClick={() => setFullscreenIndex(idx)}
                aria-label={`Ver foto ${idx + 1} em tela cheia`}
              >
                <img src={photo.photo_url} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
          <Dialog open={fullscreenIndex !== null} onOpenChange={(open) => !open && setFullscreenIndex(null)}>
            <DialogContent className="max-w-[100vw] max-h-[100dvh] w-full h-full p-0 gap-0 border-0 rounded-none bg-black/95 [&>button]:hidden">
              <button
                onClick={() => setFullscreenIndex(null)}
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                aria-label="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
              {fullscreenIndex !== null && photos[fullscreenIndex] && (
                <img
                  src={photos[fullscreenIndex].photo_url}
                  alt=""
                  className="w-full h-full object-contain"
                />
              )}
            </DialogContent>
          </Dialog>
        </>
      )}
      {photos.length === 0 && <p className="text-xs text-muted-foreground italic">Nenhuma foto nesta visita</p>}
    </div>
  );
};

export default VisitPhotos;
