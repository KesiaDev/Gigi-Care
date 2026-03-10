/**
 * VisitPhotoUploader – Enviar fotos durante a visita
 * Upload para Storage + visit_photos + visit_events (tipo photo)
 */
import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Camera, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { storageService } from "@/services/supabaseService";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import sitterConfig from "@/config/sitter";

interface VisitPhotoUploaderProps {
  visitId: string;
  petId: string;
  petsitterId: string;
  onPhotoAdded?: (photo: any, event: any) => void;
  onNotifyTutor?: (title: string, message: string) => Promise<void>;
  petName?: string;
  disabled?: boolean;
}

export default function VisitPhotoUploader({
  visitId,
  petId,
  petsitterId,
  onPhotoAdded,
  onNotifyTutor,
  petName = "seu pet",
  disabled = false,
}: VisitPhotoUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { t } = useTranslation();

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const photoUrl = await storageService.uploadVisitPhoto(file, visitId);
        const { data: photoData, error: photoErr } = await supabase
          .from("visit_photos")
          .insert({ visit_id: visitId, pet_id: petId, photo_url: photoUrl } as any)
          .select()
          .single();
        if (photoErr) throw photoErr;

        const { data: eventData, error: eventErr } = await supabase
          .from("visit_events")
          .insert({
            visit_id: visitId,
            petsitter_id: petsitterId,
            event_type: "photo",
            photo_url: photoUrl,
            description: "Foto enviada",
          } as any)
          .select()
          .single();
        if (eventErr) throw eventErr;

        onPhotoAdded?.(photoData, eventData);

        if (onNotifyTutor) {
          await onNotifyTutor(
            "Nova foto! 📸",
            `A ${sitterConfig.sitterName} enviou uma foto de ${petName} durante a visita.`
          );
        }
      }
      toast({ title: "Foto enviada! 📸" });
    } catch (err: any) {
      toast({ title: "Erro ao enviar foto", description: err.message, variant: "destructive" });
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="flex items-center gap-2">
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        capture="environment"
        className="hidden"
        onChange={handleUpload}
      />
      <Button
        variant="outline"
        size="sm"
        className="rounded-xl gap-1.5 text-xs min-h-[44px] touch-manipulation"
        onClick={() => {
          if (typeof window !== "undefined" && !window.confirm(t("permission_camera_rationale"))) return;
          fileRef.current?.click();
        }}
        disabled={uploading || disabled}
      >
        {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
        {uploading ? t("uploading") : t("send_photo")}
      </Button>
    </div>
  );
}
