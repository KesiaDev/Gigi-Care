import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Edit, Trash2, Plus, ExternalLink, AlertTriangle } from "lucide-react";
import { petsApi, visitsApi } from "@/services/api";
import { Button } from "@/components/ui/button";
import type { Pet, Visit } from "@/types/pet";
import VisitForm from "@/components/admin/VisitForm";

const statusColors: Record<string, string> = {
  "estável": "bg-green-100 text-green-800",
  "monitoramento": "bg-yellow-100 text-yellow-800",
  "atenção": "bg-red-100 text-red-800",
};

const AdminPetDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [pet, setPet] = useState<Pet | null>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  const [showVisitForm, setShowVisitForm] = useState(false);
  const isNew = id === "new";

  useEffect(() => {
    if (isNew) {
      setLoading(false);
      return;
    }
    if (!id) return;
    Promise.all([petsApi.get(id), visitsApi.list(id)])
      .then(([petData, visitsData]) => {
        setPet(petData);
        setVisits(visitsData);
      })
      .catch(() => navigate("/admin/pets"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!id || !confirm("Tem certeza que deseja excluir este pet?")) return;
    try {
      await petsApi.delete(id);
      navigate("/admin/pets");
    } catch {}
  };

  if (isNew) {
    return <PetForm onSave={() => navigate("/admin/pets")} />;
  }

  if (loading) {
    return <div className="animate-pulse space-y-4"><div className="h-8 bg-card rounded w-48" /><div className="h-64 bg-card rounded-2xl" /></div>;
  }

  if (!pet) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate("/admin/pets")} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-heading font-bold text-foreground flex-1">{pet.name}</h1>
        <Link
          to={`/pet/${pet.id}`}
          target="_blank"
          className="text-muted-foreground hover:text-primary transition-colors"
          title="Ver cartão público"
        >
          <ExternalLink className="w-5 h-5" />
        </Link>
        <Button variant="outline" size="sm" onClick={() => navigate(`/admin/pets/${pet.id}/edit`)} className="rounded-xl">
          <Edit className="w-4 h-4 mr-1" /> Editar
        </Button>
        <Button variant="outline" size="sm" onClick={handleDelete} className="rounded-xl text-destructive hover:text-destructive">
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      {pet.urgent_alert && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-destructive mt-0.5" />
          <div>
            <p className="font-heading font-bold text-destructive text-sm">Alerta Urgente</p>
            <p className="text-sm text-foreground">{pet.urgent_alert}</p>
          </div>
        </div>
      )}

      {/* Pet info cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-card rounded-2xl p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-24 h-24 rounded-xl bg-sage-soft overflow-hidden flex-shrink-0">
              {pet.photo_url ? (
                <img src={pet.photo_url} alt={pet.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl">🐾</div>
              )}
            </div>
            <div>
              <h2 className="font-heading font-bold text-lg text-foreground">{pet.name}</h2>
              <p className="text-sm text-muted-foreground">{pet.species} • {pet.breed}</p>
              <p className="text-sm text-muted-foreground">{pet.age} anos • {pet.weight}kg</p>
              <div className="flex gap-2 mt-2">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${statusColors[pet.status] || "bg-muted"}`}>
                  {pet.status}
                </span>
                {pet.tags?.map((tag) => (
                  <span key={tag} className="text-xs font-bold px-2.5 py-1 rounded-full bg-muted text-muted-foreground">{tag}</span>
                ))}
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

      {/* Visits */}
      <div className="bg-card rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-bold text-foreground text-lg">Histórico de Visitas</h3>
          <Button size="sm" className="rounded-xl" onClick={() => setShowVisitForm(!showVisitForm)}>
            <Plus className="w-4 h-4 mr-1" /> Nova Visita
          </Button>
        </div>

        {showVisitForm && (
          <VisitForm
            petId={pet.id}
            onSaved={(visit) => {
              setVisits([visit, ...visits]);
              setShowVisitForm(false);
            }}
            onCancel={() => setShowVisitForm(false)}
          />
        )}

        {visits.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">Nenhuma visita registrada</p>
        ) : (
          <div className="space-y-3">
            {visits.map((visit) => (
              <div key={visit.id} className="bg-background rounded-xl p-4 border border-border">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-heading font-bold text-sm text-foreground">
                    {new Date(visit.date).toLocaleDateString("pt-BR")}
                  </p>
                  <span className="text-xs text-muted-foreground">{visit.duration} min</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                  <div><span className="text-muted-foreground">Alimentação:</span> <span className="text-foreground">{visit.food_status}</span></div>
                  <div><span className="text-muted-foreground">Água:</span> <span className="text-foreground">{visit.water_status}</span></div>
                  <div><span className="text-muted-foreground">Evacuação:</span> <span className="text-foreground">{visit.evacuation_status || "—"}</span></div>
                  <div><span className="text-muted-foreground">Medicação:</span> <span className="text-foreground">{visit.medication_given ? "✅ Sim" : "❌ Não"}</span></div>
                </div>
                {visit.notes && <p className="text-xs text-muted-foreground mt-2">{visit.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Pet Form component inline
import PetForm from "@/components/admin/PetForm";

export default AdminPetDetail;
