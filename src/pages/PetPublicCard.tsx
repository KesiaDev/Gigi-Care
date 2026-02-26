import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { petsApi, visitsApi } from "@/services/api";
import { QRCodeSVG } from "qrcode.react";
import { ShieldCheck, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Pet, Visit } from "@/types/pet";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const statusLabels: Record<string, { label: string; color: string }> = {
  "estável": { label: "Estável", color: "bg-green-100 text-green-800" },
  "monitoramento": { label: "Em monitoramento", color: "bg-yellow-100 text-yellow-800" },
  "atenção": { label: "Atenção", color: "bg-red-100 text-red-800" },
};

const PetPublicCard = () => {
  const { id } = useParams<{ id: string }>();
  const [pet, setPet] = useState<Pet | null>(null);
  const [lastVisit, setLastVisit] = useState<Visit | null>(null);
  const [loading, setLoading] = useState(true);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!id) return;
    Promise.all([petsApi.getPublic(id), visitsApi.list(id).catch(() => [])])
      .then(([petData, visits]) => {
        setPet(petData);
        if (visits.length > 0) setLastVisit(visits[0]);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleDownloadPdf = async () => {
    if (!cardRef.current) return;
    const canvas = await html2canvas(cardRef.current, { scale: 2, backgroundColor: null });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, "PNG", 0, 10, pdfWidth, pdfHeight);
    pdf.save(`${pet?.name || "pet"}-card.pdf`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!pet) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-4xl mb-4">🐾</p>
          <p className="font-heading font-bold text-foreground text-xl">Pet não encontrado</p>
          <p className="text-muted-foreground text-sm mt-2">Este cartão não está disponível.</p>
        </div>
      </div>
    );
  }

  const status = statusLabels[pet.status] || statusLabels["estável"];
  const pageUrl = window.location.href;

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-md mx-auto">
        <div ref={cardRef} className="bg-card rounded-3xl shadow-lg overflow-hidden">
          {/* Photo */}
          <div className="h-56 bg-sage-soft relative">
            {pet.photo_url ? (
              <img src={pet.photo_url} alt={pet.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-7xl">🐾</div>
            )}
            <div className="absolute bottom-3 right-3">
              <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${status.color} shadow-sm`}>
                {status.label}
              </span>
            </div>
          </div>

          {/* Info */}
          <div className="p-6 space-y-4">
            <div className="text-center">
              <h1 className="text-2xl font-heading font-bold text-foreground">{pet.name}</h1>
              <p className="text-sm text-muted-foreground mt-1">
                {pet.species} • {pet.breed} • {pet.age} {pet.age === 1 ? "ano" : "anos"}
              </p>
            </div>

            {pet.tags?.length > 0 && (
              <div className="flex justify-center gap-2">
                {pet.tags.map((tag) => (
                  <span key={tag} className="text-xs font-bold px-2.5 py-1 rounded-full bg-muted text-muted-foreground">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {lastVisit && (
              <div className="bg-background rounded-xl p-4 border border-border">
                <p className="text-xs font-heading font-semibold text-muted-foreground mb-1">Última visita</p>
                <p className="text-sm font-heading font-bold text-foreground">
                  {new Date(lastVisit.date).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}
                </p>
                <div className="grid grid-cols-2 gap-1 mt-2 text-xs text-muted-foreground">
                  <span>🍽️ {lastVisit.food_status}</span>
                  <span>💧 {lastVisit.water_status}</span>
                  <span>🧠 {lastVisit.behavior_status}</span>
                  <span>💊 {lastVisit.medication_given ? "Administrada" : "N/A"}</span>
                </div>
              </div>
            )}

            {/* QR Code */}
            <div className="flex flex-col items-center gap-3 pt-2">
              <QRCodeSVG value={pageUrl} size={100} level="M" />
              <p className="text-[10px] text-muted-foreground">Escaneie para acessar este cartão</p>
            </div>

            {/* Selo Gigi Care */}
            <div className="flex items-center justify-center gap-2 pt-2 border-t border-border">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <span className="text-xs font-heading font-bold text-primary">Gigi Care</span>
              <span className="text-[10px] text-muted-foreground">• Cuidado com base veterinária</span>
            </div>
          </div>
        </div>

        {/* Download button */}
        <div className="mt-6 text-center">
          <Button onClick={handleDownloadPdf} variant="outline" className="rounded-xl font-heading font-bold gap-2">
            <Download className="w-4 h-4" />
            Baixar PDF
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PetPublicCard;
