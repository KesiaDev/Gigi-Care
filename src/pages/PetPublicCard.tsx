import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import sitterConfig from "@/config/sitter";
import { QRCodeSVG } from "qrcode.react";
import { ShieldCheck, Download, TrendingUp, Pill, Utensils, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const statusLabels: Record<string, { label: string; color: string }> = {
  "estável": { label: "Estável", color: "bg-green-100 text-green-800" },
  "monitoramento": { label: "Em monitoramento", color: "bg-yellow-100 text-yellow-800" },
  "atenção": { label: "Atenção", color: "bg-red-100 text-red-800" },
};

const PetPublicCard = () => {
  const { id } = useParams<{ id: string }>();
  const [pet, setPet] = useState<any>(null);
  const [visits, setVisits] = useState<any[]>([]);
  const [weightHistory, setWeightHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      supabase.from("pets").select("*").eq("id", id).single(),
      supabase.from("visits").select("*").eq("pet_id", id).order("date", { ascending: false }).limit(10),
      supabase.from("weight_history").select("*").eq("pet_id", id).order("recorded_at", { ascending: true }),
    ])
      .then(([petRes, visitsRes, weightRes]) => {
        if (petRes.data) setPet(petRes.data);
        if (visitsRes.data) setVisits(visitsRes.data);
        if (weightRes.data) setWeightHistory(weightRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleDownloadPdf = async () => {
    if (!cardRef.current) return;
    const canvas = await html2canvas(cardRef.current, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: "#ffffff",
      windowWidth: 420,
    });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const margin = 10;
    const contentWidth = pdfWidth - margin * 2;
    const imgHeight = (canvas.height * contentWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = margin;

    pdf.addImage(imgData, "PNG", margin, position, contentWidth, imgHeight);
    heightLeft -= (pdf.internal.pageSize.getHeight() - margin * 2);

    while (heightLeft > 0) {
      position = heightLeft - imgHeight + margin;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", margin, position, contentWidth, imgHeight);
      heightLeft -= (pdf.internal.pageSize.getHeight() - margin * 2);
    }

    pdf.save(`${pet?.name || "pet"}-card.pdf`);
  };

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  if (!pet) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <p className="text-4xl mb-4">🐾</p>
        <p className="font-heading font-bold text-foreground text-xl">Pet não encontrado</p>
        <p className="text-muted-foreground text-sm mt-2">Este cartão não está disponível.</p>
      </div>
    </div>
  );

  const status = statusLabels[pet.status] || statusLabels["estável"];
  const pageUrl = window.location.href;
  const lastVisit = visits[0];

  const weightChartData = weightHistory.map((w) => ({
    date: new Date(w.recorded_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }),
    peso: Number(w.weight),
  }));

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-md mx-auto space-y-4">
        {/* Main Card */}
        <div ref={cardRef} className="bg-card rounded-3xl shadow-lg overflow-hidden">
          <div className="h-56 bg-sage-soft relative">
            {pet.photo_url ? <img src={pet.photo_url} alt={pet.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-7xl">🐾</div>}
            <div className="absolute bottom-3 right-3">
              <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${status.color} shadow-sm`}>{status.label}</span>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div className="text-center">
              <h1 className="text-2xl font-heading font-bold text-foreground">{pet.name}</h1>
              <p className="text-sm text-muted-foreground mt-1">{pet.species} • {pet.breed} • {pet.age} {pet.age === 1 ? "ano" : "anos"} {pet.weight ? `• ${pet.weight}kg` : ""}</p>
            </div>

            {pet.tags?.length > 0 && (
              <div className="flex justify-center gap-2 flex-wrap">
                {pet.tags.map((tag: string) => <span key={tag} className="text-xs font-bold px-2.5 py-1 rounded-full bg-muted text-muted-foreground">{tag}</span>)}
              </div>
            )}

            {/* Health Info */}
            <div className="grid grid-cols-1 gap-3">
              {pet.medications && (
                <div className="bg-background rounded-xl p-3 border border-border flex items-start gap-2">
                  <Pill className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-heading font-semibold text-muted-foreground">Medicações</p>
                    <p className="text-sm text-foreground">{pet.medications}</p>
                  </div>
                </div>
              )}
              {pet.feeding_routine && (
                <div className="bg-background rounded-xl p-3 border border-border flex items-start gap-2">
                  <Utensils className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-heading font-semibold text-muted-foreground">Alimentação</p>
                    <p className="text-sm text-foreground">{pet.feeding_routine}</p>
                  </div>
                </div>
              )}
              {pet.allergies && (
                <div className="bg-background rounded-xl p-3 border border-border flex items-start gap-2">
                  <Heart className="w-4 h-4 text-destructive mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-heading font-semibold text-muted-foreground">Alergias</p>
                    <p className="text-sm text-foreground">{pet.allergies}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Weight Chart */}
            {weightChartData.length > 1 && (
              <div className="bg-background rounded-xl p-4 border border-border">
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  <p className="text-xs font-heading font-semibold text-muted-foreground">Evolução de Peso</p>
                </div>
                <ResponsiveContainer width="100%" height={120}>
                  <LineChart data={weightChartData}>
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" width={30} />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                    <Line type="monotone" dataKey="peso" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3, fill: "hsl(var(--primary))" }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Visit History */}
            {visits.length > 0 && (
              <div className="bg-background rounded-xl p-4 border border-border">
                <p className="text-xs font-heading font-semibold text-muted-foreground mb-3">
                  Histórico de Visitas ({visits.length})
                </p>
                <div className="space-y-3">
                  {visits.map((visit, i) => (
                    <div key={visit.id} className={`${i > 0 ? "border-t border-border pt-3" : ""}`}>
                      <p className="text-sm font-heading font-bold text-foreground">
                        {new Date(visit.date).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}
                        <span className="text-xs font-normal text-muted-foreground ml-2">{visit.duration}min</span>
                      </p>
                      <div className="grid grid-cols-2 gap-1 mt-1.5 text-xs text-muted-foreground">
                        <span>🍽️ {visit.food_status}</span>
                        <span>💧 {visit.water_status}</span>
                        <span>🧠 {visit.behavior_status}</span>
                        <span>💊 {visit.medication_given ? "Administrada" : "N/A"}</span>
                      </div>
                      {visit.notes && <p className="text-xs text-muted-foreground mt-1 italic">"{visit.notes}"</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col items-center gap-3 pt-2">
              <QRCodeSVG value={pageUrl} size={100} level="M" />
              <p className="text-[10px] text-muted-foreground">Escaneie para acessar este cartão</p>
            </div>

            <div className="flex items-center justify-center gap-2 pt-2 border-t border-border">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <span className="text-xs font-heading font-bold text-primary">{sitterConfig.brandName}</span>
              <span className="text-[10px] text-muted-foreground">• Cuidado com base veterinária</span>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Button onClick={handleDownloadPdf} variant="outline" className="rounded-xl font-heading font-bold gap-2">
            <Download className="w-4 h-4" /> Baixar PDF
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PetPublicCard;
