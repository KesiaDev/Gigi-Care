import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Edit, Trash2, Plus, ExternalLink, AlertTriangle, Copy, Check, Share2, Navigation, CheckCircle2, XCircle, MoreVertical, Camera, Clock, Gift, Stamp } from "lucide-react";
import { petsService, visitsService, weightService, notificationsService } from "@/services/supabaseService";
import { sendEmailNotification } from "@/services/notificationService";
import { supabase } from "@/integrations/supabase/client";
import { useChatSound } from "@/hooks/useChatSound";
import { showLocalNotification } from "@/services/notificationService";
import { Button } from "@/components/ui/button";
import VisitForm from "@/components/admin/VisitForm";
import VisitPhotos from "@/components/admin/VisitPhotos";
import VaccineSection from "@/components/admin/VaccineSection";
import PetForm from "@/components/admin/PetForm";
import PetChat from "@/components/chat/PetChat";
import { QRCodeSVG } from "qrcode.react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const statusColors: Record<string, string> = {
  "estável": "bg-green-100 text-green-800",
  "monitoramento": "bg-yellow-100 text-yellow-800",
  "atenção": "bg-red-100 text-red-800",
};

const AdminPetDetail = () => {
  const { playSound } = useChatSound();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [pet, setPet] = useState<any>(null);
  const [visits, setVisits] = useState<any[]>([]);
  const [weightHistory, setWeightHistory] = useState<any[]>([]);
  const [vaccines, setVaccines] = useState<any[]>([]);
  const [visitPhotos, setVisitPhotos] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(true);
  const [showVisitForm, setShowVisitForm] = useState(false);
  const [editingVisit, setEditingVisit] = useState<any>(null);
  const [deletingVisitId, setDeletingVisitId] = useState<string | null>(null);
  const [showShareCard, setShowShareCard] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const isNew = id === "new";

  useEffect(() => {
    if (isNew) { setLoading(false); return; }
    if (!id) return;
    Promise.all([
      petsService.get(id),
      visitsService.list(id),
      weightService.list(id),
      supabase.from("vaccines").select("*").eq("pet_id", id).order("date_administered", { ascending: false }),
      supabase.from("visit_photos").select("*").eq("pet_id", id).order("created_at", { ascending: false }),
    ])
      .then(([petData, visitsData, weightData, vaccinesRes, photosRes]) => {
        setPet(petData);
        setVisits(visitsData);
        setWeightHistory(weightData);
        setVaccines(vaccinesRes.data || []);
        const grouped: Record<string, any[]> = {};
        (photosRes.data || []).forEach((p: any) => {
          if (!grouped[p.visit_id]) grouped[p.visit_id] = [];
          grouped[p.visit_id].push(p);
        });
        setVisitPhotos(grouped);
      })
      .catch(() => navigate("/admin/pets"))
      .finally(() => setLoading(false));
  }, [id]);

  // Realtime: notify admin with sound when tutor sends a chat message
  useEffect(() => {
    if (!id || isNew) return;
    const channel = supabase
      .channel(`admin-chat-notify-${id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `pet_id=eq.${id}` },
        (payload) => {
          const msg = payload.new as any;
          if (msg.sender_type === "tutor") {
            playSound();
            showLocalNotification(
              `💬 Nova mensagem do tutor`,
              msg.content?.substring(0, 80) || "Nova mensagem recebida"
            );
          }
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [id, isNew, playSound]);

  const handleDelete = async () => {
    if (!id || !confirm("Tem certeza que deseja excluir este pet?")) return;
    try { await petsService.delete(id); navigate("/admin/pets"); } catch {}
  };

  /** Delete a single visit with confirmation */
  const handleDeleteVisit = async () => {
    if (!deletingVisitId) return;
    try {
      await visitsService.delete(deletingVisitId);
      setVisits((prev) => prev.filter((v) => v.id !== deletingVisitId));
      toast({ title: "Visita excluída", description: "O registro foi removido com sucesso." });
    } catch (err: any) {
      toast({ title: "Erro ao excluir", description: err.message, variant: "destructive" });
    }
    setDeletingVisitId(null);
  };

  /** Duplicate a visit (copy all fields except id) */
  const handleDuplicateVisit = async (visit: any) => {
    try {
      const { id: _id, created_at: _ca, live_status: _ls, ...rest } = visit;
      const today = new Date();
      const localDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
      const dup = await visitsService.create({ ...rest, date: localDate });
      setVisits((prev) => [dup, ...prev]);
      toast({ title: "Visita duplicada", description: "Uma cópia da visita foi criada com a data de hoje." });
    } catch (err: any) {
      toast({ title: "Erro ao duplicar", description: err.message, variant: "destructive" });
    }
  };

  /** Helper: group visits by date for display */
  const groupVisitsByDate = (visitsList: any[]) => {
    const groups: Record<string, any[]> = {};
    visitsList.forEach((v) => {
      const key = v.date || "Sem data";
      if (!groups[key]) groups[key] = [];
      groups[key].push(v);
    });
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
  };

  /** Live status badge component */
  const getStatusBadge = (status: string | null) => {
    if (!status) return null;
    const map: Record<string, { label: string; classes: string }> = {
      a_caminho: { label: "🚗 A caminho", classes: "bg-blue-100 text-blue-800" },
      chegou: { label: "🟢 Chegou", classes: "bg-green-100 text-green-800" },
      em_andamento: { label: "⏳ Em andamento", classes: "bg-yellow-100 text-yellow-800" },
      finalizada: { label: "✔ Finalizada", classes: "bg-emerald-100 text-emerald-800" },
    };
    const s = map[status] || { label: status, classes: "bg-muted text-muted-foreground" };
    return <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${s.classes}`}>{s.label}</span>;
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}/pet/${id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast({ title: "Link copiado!", description: "Envie ao tutor via WhatsApp ou e-mail." });
    setTimeout(() => setCopied(false), 2000);
  };

  if (isNew) return <PetForm onSave={() => navigate("/admin/pets")} />;
  if (loading) return <div className="animate-pulse space-y-4"><div className="h-8 bg-card rounded w-48" /><div className="h-64 bg-card rounded-2xl" /></div>;
  if (!pet) return null;

  const publicUrl = `${window.location.origin}/pet/${pet.id}`;
  const weightChartData = weightHistory.map((w) => ({
    date: new Date(w.recorded_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }),
    peso: Number(w.weight),
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate("/admin/pets")} className="text-muted-foreground hover:text-foreground"><ArrowLeft className="w-5 h-5" /></button>
        <h1 className="text-2xl font-heading font-bold text-foreground flex-1">{pet.name}</h1>
        <Button variant="outline" size="sm" className="rounded-xl gap-1.5" onClick={() => setShowShareCard(!showShareCard)}>
          <Share2 className="w-4 h-4" /> Compartilhar
        </Button>
        <Link to={`/pet/${pet.id}`} target="_blank" className="text-muted-foreground hover:text-primary transition-colors" title="Ver cartão público"><ExternalLink className="w-5 h-5" /></Link>
        <Button variant="outline" size="sm" onClick={() => navigate(`/admin/pets/${pet.id}/edit`)} className="rounded-xl"><Edit className="w-4 h-4 mr-1" /> Editar</Button>
        <Button variant="outline" size="sm" onClick={handleDelete} className="rounded-xl text-destructive hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
      </div>

      {/* Share Card */}
      {showShareCard && (
        <div className="bg-card rounded-2xl p-6 shadow-sm border border-border">
          <h3 className="font-heading font-bold text-foreground mb-4">Compartilhar com o Tutor</h3>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <QRCodeSVG value={publicUrl} size={140} level="M" />
            <div className="flex-1 space-y-3">
              <p className="text-sm text-muted-foreground">Envie o link ou QR Code do cartão digital para o tutor acompanhar as informações de <strong className="text-foreground">{pet.name}</strong>.</p>
              <div className="flex items-center gap-2">
                <input readOnly value={publicUrl} className="flex-1 text-xs bg-background border border-border rounded-xl px-3 py-2 text-foreground" />
                <Button variant="outline" size="sm" className="rounded-xl gap-1.5" onClick={handleCopyLink}>
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? "Copiado!" : "Copiar"}
                </Button>
              </div>
              <p className="text-[11px] text-muted-foreground">O tutor verá: status, visitas, peso, medicações e alimentação.</p>
            </div>
          </div>
        </div>
      )}

      {pet.urgent_alert && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-destructive mt-0.5" />
          <div>
            <p className="font-heading font-bold text-destructive text-sm">Alerta Urgente</p>
            <p className="text-sm text-foreground">{pet.urgent_alert}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Pet Info */}
        <div className="bg-card rounded-2xl p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-24 h-24 rounded-xl bg-sage-soft overflow-hidden flex-shrink-0">
              {pet.photo_url ? <img src={pet.photo_url} alt={pet.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-4xl">🐾</div>}
            </div>
            <div>
              <h2 className="font-heading font-bold text-lg text-foreground">{pet.name}</h2>
              <p className="text-sm text-muted-foreground">{pet.species} • {pet.breed}</p>
              <p className="text-sm text-muted-foreground">{pet.age} anos • {pet.weight}kg</p>
              <div className="flex gap-2 mt-2">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${statusColors[pet.status] || "bg-muted"}`}>{pet.status}</span>
                {pet.tags?.map((tag: string) => <span key={tag} className="text-xs font-bold px-2.5 py-1 rounded-full bg-muted text-muted-foreground">{tag}</span>)}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-2xl p-6 shadow-sm">
          <h3 className="font-heading font-bold text-foreground mb-3">Tutor</h3>
          <p className="text-sm text-foreground">{pet.tutor_name}</p>
          <p className="text-sm text-muted-foreground">{pet.tutor_phone}</p>
          <p className="text-sm text-muted-foreground">{pet.tutor_email}</p>
          <p className="text-sm text-muted-foreground mt-1">{pet.address}</p>
        </div>

        <div className="bg-card rounded-2xl p-6 shadow-sm">
          <h3 className="font-heading font-bold text-foreground mb-3">Saúde</h3>
          <div className="space-y-2 text-sm">
            <div><span className="text-muted-foreground">Veterinário:</span> <span className="text-foreground">{pet.vet_name || "—"}</span></div>
            <div><span className="text-muted-foreground">Alergias:</span> <span className="text-foreground">{pet.allergies || "Nenhuma"}</span></div>
            <div><span className="text-muted-foreground">Condições:</span> <span className="text-foreground">{pet.medical_conditions || "Nenhuma"}</span></div>
            <div><span className="text-muted-foreground">Medicamentos:</span> <span className="text-foreground">{pet.medications || "Nenhum"}</span></div>
          </div>
        </div>

        <div className="bg-card rounded-2xl p-6 shadow-sm">
          <h3 className="font-heading font-bold text-foreground mb-3">Rotina</h3>
          <div className="space-y-2 text-sm">
            <div><span className="text-muted-foreground">Alimentação:</span> <span className="text-foreground">{pet.feeding_routine || "—"}</span></div>
            <div><span className="text-muted-foreground">Comportamento:</span> <span className="text-foreground">{pet.behavior_notes || "—"}</span></div>
          </div>
        </div>
      </div>

      {/* Weight Chart */}
      {weightChartData.length > 0 && (
        <div className="bg-card rounded-2xl p-6 shadow-sm">
          <h3 className="font-heading font-bold text-foreground text-lg mb-4">📊 Evolução de Peso</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={weightChartData}>
              <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" width={35} unit="kg" />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Line type="monotone" dataKey="peso" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4, fill: "hsl(var(--primary))" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Loyalty Card Admin */}
      {(() => {
        const LOYALTY_TOTAL = 10;
        const stamps = pet.loyalty_stamps || 0;
        const loyaltyCount = stamps % LOYALTY_TOTAL;
        const loyaltyCycles = Math.floor(stamps / LOYALTY_TOTAL);
        return (
          <div className="bg-card rounded-2xl p-6 shadow-sm">
            <h3 className="font-heading font-bold text-foreground text-lg mb-4 flex items-center gap-2">
              <Gift className="w-5 h-5 text-primary" /> Cartão Fidelidade
              {loyaltyCycles > 0 && (
                <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full font-bold">
                  🎉 {loyaltyCycles}x resgatado!
                </span>
              )}
            </h3>
            <div className="flex gap-2 mb-3 flex-wrap">
              {Array.from({ length: LOYALTY_TOTAL }).map((_, i) => (
                <div
                  key={i}
                  className={`text-2xl transition-all ${
                    i < loyaltyCount
                      ? "opacity-100 drop-shadow-sm scale-110"
                      : i === LOYALTY_TOTAL - 1
                      ? "opacity-30 animate-pulse"
                      : "opacity-15"
                  }`}
                >
                  🐾
                </div>
              ))}
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              {loyaltyCount}/{LOYALTY_TOTAL} serviços — {loyaltyCount === LOYALTY_TOTAL - 1
                ? "🎁 Próximo serviço é gratuito!"
                : `Faltam ${LOYALTY_TOTAL - loyaltyCount} para o serviço gratuito`}
            </p>
            <div className="flex gap-3">
              <Button
                className="rounded-xl gap-2"
                onClick={async () => {
                  const newStamps = stamps + 1;
                  await supabase.from("pets").update({ loyalty_stamps: newStamps } as any).eq("id", pet.id);
                  setPet({ ...pet, loyalty_stamps: newStamps });
                  if (pet.tutor_email) {
                    const newCount = newStamps % LOYALTY_TOTAL;
                    const isFree = newCount === 0;
                    const msg = isFree
                      ? `🎉 Parabéns! Você completou ${LOYALTY_TOTAL} serviços e ganhou um serviço gratuito para ${pet.name}!`
                      : `🐾 +1 no Cartão Fidelidade de ${pet.name}! Agora ${newCount}/${LOYALTY_TOTAL} serviços.`;
                    const title = isFree ? "🎁 Serviço gratuito desbloqueado!" : "🐾 Cartão Fidelidade atualizado!";
                    await notificationsService.createForPet(pet.id, pet.tutor_email, "loyalty", title, msg);
                    sendEmailNotification(pet.tutor_email, pet.name, "loyalty", title, msg);
                  }
                  toast({ title: "Selo adicionado! 🐾", description: `${pet.name} agora tem ${newStamps} selos.` });
                }}
              >
                <Stamp className="w-4 h-4" /> Carimbar Serviço
              </Button>
              {stamps > 0 && (
                <Button
                  variant="outline"
                  className="rounded-xl gap-2"
                  onClick={async () => {
                    const newStamps = stamps - 1;
                    await supabase.from("pets").update({ loyalty_stamps: newStamps } as any).eq("id", pet.id);
                    setPet({ ...pet, loyalty_stamps: newStamps });
                    toast({ title: "Selo removido", description: `${pet.name} agora tem ${newStamps} selos.` });
                  }}
                >
                  <XCircle className="w-4 h-4" /> Remover Selo
                </Button>
              )}
            </div>
          </div>
        );
      })()}

      {/* Vaccines */}
      <VaccineSection petId={pet.id} vaccines={vaccines} onVaccinesChange={setVaccines} />

      {/* Live Status Buttons */}
      <div className="bg-card rounded-2xl p-6 shadow-sm">
        <h3 className="font-heading font-bold text-foreground text-lg mb-4 flex items-center gap-2">
          <Navigation className="w-5 h-5 text-primary" /> Status ao Vivo
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Informe o tutor sobre seu deslocamento. {pet.tutor_email ? `Notificação será enviada para ${pet.tutor_email}.` : "⚠️ Cadastre o e-mail do tutor para enviar notificações."}
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            className="rounded-xl gap-2 border-blue-300 text-blue-700 hover:bg-blue-50"
            onClick={async () => {
              let targetVisit = visits[0];
              if (!targetVisit) {
                targetVisit = await visitsService.create({ pet_id: pet.id, live_status: "a_caminho" });
                setVisits([targetVisit]);
              } else {
                await supabase.from("visits").update({ live_status: "a_caminho" } as any).eq("id", targetVisit.id);
                setVisits((prev) => [{ ...prev[0], live_status: "a_caminho" }, ...prev.slice(1)]);
              }
              if (pet.tutor_email) {
                await notificationsService.createForPet(pet.id, pet.tutor_email, "a_caminho", "A caminho! 🚗", `A pet sitter está a caminho de ${pet.name}.`);
                sendEmailNotification(pet.tutor_email, pet.name, "a_caminho", "A caminho! 🚗", `A pet sitter está a caminho de ${pet.name}.`);
              }
              toast({ title: "Status atualizado!", description: "Tutor notificado: A caminho" });
            }}
          >
            <Navigation className="w-4 h-4" /> A caminho
          </Button>
          <Button
            variant="outline"
            className="rounded-xl gap-2 border-green-300 text-green-700 hover:bg-green-50"
            onClick={async () => {
              let targetVisit = visits[0];
              if (!targetVisit) {
                targetVisit = await visitsService.create({ pet_id: pet.id, live_status: "chegou" });
                setVisits([targetVisit]);
              } else {
                await supabase.from("visits").update({ live_status: "chegou" } as any).eq("id", targetVisit.id);
                setVisits((prev) => [{ ...prev[0], live_status: "chegou" }, ...prev.slice(1)]);
              }
              if (pet.tutor_email) {
                await notificationsService.createForPet(pet.id, pet.tutor_email, "chegou", "Cheguei! ✅", `A pet sitter chegou para cuidar de ${pet.name}.`);
                sendEmailNotification(pet.tutor_email, pet.name, "chegou", "Cheguei! ✅", `A pet sitter chegou para cuidar de ${pet.name}.`);
              }
              toast({ title: "Status atualizado!", description: "Tutor notificado: Chegou" });
            }}
          >
            <CheckCircle2 className="w-4 h-4" /> Cheguei
          </Button>
          <Button
            variant="outline"
            className="rounded-xl gap-2"
            onClick={async () => {
              if (!visits[0]) return;
              await supabase.from("visits").update({ live_status: null } as any).eq("id", visits[0].id);
              setVisits((prev) => [{ ...prev[0], live_status: null }, ...prev.slice(1)]);
              toast({ title: "Status limpo" });
            }}
          >
            <XCircle className="w-4 h-4" /> Limpar status
          </Button>
        </div>
      </div>

      {/* Visits */}
      <div className="bg-card rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-bold text-foreground text-lg">🐾 Histórico de Visitas</h3>
          {(() => {
            const currentStatus = visits[0]?.live_status;
            const canCreate = currentStatus === "chegou" || currentStatus === "em_andamento";
            return (
              <Button
                size="sm"
                className="rounded-xl"
                disabled={!canCreate}
                title={!canCreate ? "Clique em 'Cheguei' antes de registrar uma visita" : ""}
                onClick={() => { setEditingVisit(null); setShowVisitForm(!showVisitForm); }}
              >
                <Plus className="w-4 h-4 mr-1" /> Nova Visita
              </Button>
            );
          })()}
        </div>

        {/* New visit form */}
        {showVisitForm && !editingVisit && (
          <VisitForm petId={pet.id} onSaved={(visit) => {
            setVisits([visit, ...visits]);
            setShowVisitForm(false);
            if (pet.tutor_email) {
              notificationsService.createForPet(pet.id, pet.tutor_email, "visit", "Nova visita registrada 📋", `Nova visita registrada para ${pet.name} em ${new Date(visit.date).toLocaleDateString("pt-BR")}.`);
              sendEmailNotification(pet.tutor_email, pet.name, "visit", "Nova visita registrada 📋", `Nova visita registrada para ${pet.name} em ${new Date(visit.date).toLocaleDateString("pt-BR")}.`);
            }
          }} onCancel={() => setShowVisitForm(false)} />
        )}

        {/* Edit visit form */}
        {editingVisit && (
          <VisitForm petId={pet.id} initialData={editingVisit} onSaved={(updated) => {
            setVisits((prev) => prev.map((v) => v.id === updated.id ? updated : v));
            setEditingVisit(null);
            toast({ title: "Visita atualizada! ✅" });
          }} onCancel={() => setEditingVisit(null)} />
        )}

        {visits.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">Nenhuma visita registrada</p>
        ) : (
          <div className="space-y-5">
            {groupVisitsByDate(visits).map(([dateKey, dateVisits]) => (
              <div key={dateKey}>
                {/* Date group header */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-heading font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    📅 {new Date(dateKey + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short", year: "numeric" })}
                  </span>
                  <span className="text-[10px] text-muted-foreground">{dateVisits.length} visita{dateVisits.length > 1 ? "s" : ""}</span>
                </div>

                <div className="space-y-3">
                  {dateVisits.map((visit) => (
                    <div key={visit.id} className="bg-background rounded-xl p-4 border border-border group hover:border-primary/30 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {getStatusBadge(visit.live_status)}
                          {visit.duration && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {visit.duration} min
                            </span>
                          )}
                        </div>

                        {/* Action menu */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-xl">
                            <DropdownMenuItem onClick={() => { setShowVisitForm(false); setEditingVisit(visit); }} className="gap-2">
                              <Edit className="w-3.5 h-3.5" /> Editar visita
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDuplicateVisit(visit)} className="gap-2">
                              <Copy className="w-3.5 h-3.5" /> Duplicar visita
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setDeletingVisitId(visit.id)} className="gap-2 text-destructive focus:text-destructive">
                              <Trash2 className="w-3.5 h-3.5" /> Excluir visita
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                        <div><span className="text-muted-foreground">Alimentação:</span> <span className="text-foreground">{visit.food_status}</span></div>
                        <div><span className="text-muted-foreground">Água:</span> <span className="text-foreground">{visit.water_status}</span></div>
                        <div><span className="text-muted-foreground">Evacuação:</span> <span className="text-foreground">{visit.evacuation_status || "—"}</span></div>
                        <div><span className="text-muted-foreground">Medicação:</span> <span className="text-foreground">{visit.medication_given ? "✅ Sim" : "❌ Não"}</span></div>
                      </div>
                      {visit.behavior_status && visit.behavior_status !== "Tranquilo" && (
                        <p className="text-xs text-muted-foreground mt-1">Comportamento: <span className="text-foreground font-medium">{visit.behavior_status}</span></p>
                      )}
                      {visit.notes && <p className="text-xs text-muted-foreground mt-2 italic">📝 {visit.notes}</p>}

                      <VisitPhotos
                        visitId={visit.id}
                        petId={pet.id}
                        photos={visitPhotos[visit.id] || []}
                        onPhotosChange={(photos) => setVisitPhotos((prev) => ({ ...prev, [visit.id]: photos }))}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete visit confirmation dialog */}
      <AlertDialog open={!!deletingVisitId} onOpenChange={(open) => !open && setDeletingVisitId(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>🐾 Excluir visita?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta visita? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteVisit} className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Chat */}
      {user?.email && (
        <PetChat petId={pet.id} senderType="admin" senderEmail={user.email} petName={pet.name} tutorName={pet.tutor_name || "Tutor"} tutorEmail={pet.tutor_email || undefined} sitterName="Giovanna" />
      )}
    </div>
  );
};

export default AdminPetDetail;
