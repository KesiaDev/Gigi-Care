import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { petsApi, uploadApi } from "@/services/api";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Upload } from "lucide-react";
import type { Pet } from "@/types/pet";

interface PetFormProps {
  initialData?: Pet;
  onSave?: () => void;
}

const PetForm = ({ initialData, onSave }: PetFormProps) => {
  const navigate = useNavigate();
  const isEditing = !!initialData;

  const [form, setForm] = useState({
    name: initialData?.name || "",
    species: initialData?.species || "Cachorro",
    breed: initialData?.breed || "",
    age: initialData?.age || 0,
    weight: initialData?.weight || 0,
    photo_url: initialData?.photo_url || "",
    tutor_name: initialData?.tutor_name || "",
    tutor_phone: initialData?.tutor_phone || "",
    tutor_email: initialData?.tutor_email || "",
    address: initialData?.address || "",
    vet_name: initialData?.vet_name || "",
    allergies: initialData?.allergies || "",
    medical_conditions: initialData?.medical_conditions || "",
    feeding_routine: initialData?.feeding_routine || "",
    medications: initialData?.medications || "",
    behavior_notes: initialData?.behavior_notes || "",
    status: initialData?.status || "estável",
    tags: initialData?.tags || [],
    urgent_alert: initialData?.urgent_alert || "",
  });

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleChange = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadApi.upload(file);
      handleChange("photo_url", url);
    } catch {
      alert("Erro ao enviar foto");
    }
    setUploading(false);
  };

  const toggleTag = (tag: string) => {
    const current = form.tags;
    handleChange("tags", current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEditing && initialData) {
        await petsApi.update(initialData.id, form);
      } else {
        await petsApi.create(form);
      }
      onSave ? onSave() : navigate("/admin/pets");
    } catch (err: any) {
      alert(err.message || "Erro ao salvar");
    }
    setSaving(false);
  };

  const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="space-y-1.5">
      <label className="text-sm font-heading font-semibold text-foreground">{label}</label>
      {children}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate("/admin/pets")} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-heading font-bold text-foreground">
          {isEditing ? "Editar Pet" : "Cadastrar Novo Pet"}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Photo */}
        <div className="bg-card rounded-2xl p-6 shadow-sm">
          <h2 className="font-heading font-bold text-foreground mb-4">📷 Foto</h2>
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-xl bg-sage-soft overflow-hidden flex-shrink-0">
              {form.photo_url ? (
                <img src={form.photo_url} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-3xl">🐾</div>
              )}
            </div>
            <label className="cursor-pointer flex items-center gap-2 text-sm font-heading font-semibold text-primary hover:underline">
              <Upload className="w-4 h-4" />
              {uploading ? "Enviando..." : "Enviar foto"}
              <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
            </label>
          </div>
        </div>

        {/* Basic info */}
        <div className="bg-card rounded-2xl p-6 shadow-sm">
          <h2 className="font-heading font-bold text-foreground mb-4">🐾 Informações Básicas</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Nome">
              <Input value={form.name} onChange={(e) => handleChange("name", e.target.value)} required className="rounded-xl" />
            </Field>
            <Field label="Espécie">
              <select
                value={form.species}
                onChange={(e) => handleChange("species", e.target.value)}
                className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
              >
                <option>Cachorro</option>
                <option>Gato</option>
                <option>Outro</option>
              </select>
            </Field>
            <Field label="Raça">
              <Input value={form.breed} onChange={(e) => handleChange("breed", e.target.value)} className="rounded-xl" />
            </Field>
            <Field label="Idade (anos)">
              <Input type="number" value={form.age} onChange={(e) => handleChange("age", Number(e.target.value))} className="rounded-xl" />
            </Field>
            <Field label="Peso (kg)">
              <Input type="number" step="0.1" value={form.weight} onChange={(e) => handleChange("weight", Number(e.target.value))} className="rounded-xl" />
            </Field>
            <Field label="Status">
              <select
                value={form.status}
                onChange={(e) => handleChange("status", e.target.value)}
                className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="estável">Estável</option>
                <option value="monitoramento">Monitoramento</option>
                <option value="atenção">Atenção</option>
              </select>
            </Field>
          </div>

          {/* Tags */}
          <div className="mt-4">
            <p className="text-sm font-heading font-semibold text-foreground mb-2">Tags</p>
            <div className="flex gap-2">
              {["alérgico", "idoso", "filhote"].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-full transition-colors ${
                    form.tags.includes(tag) ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Urgent alert */}
          <div className="mt-4">
            <Field label="🚨 Alerta Urgente (opcional)">
              <Input value={form.urgent_alert} onChange={(e) => handleChange("urgent_alert", e.target.value)} placeholder="Ex: Não pode tomar banho até dia 15" className="rounded-xl" />
            </Field>
          </div>
        </div>

        {/* Tutor */}
        <div className="bg-card rounded-2xl p-6 shadow-sm">
          <h2 className="font-heading font-bold text-foreground mb-4">👤 Tutor</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Nome do Tutor">
              <Input value={form.tutor_name} onChange={(e) => handleChange("tutor_name", e.target.value)} className="rounded-xl" />
            </Field>
            <Field label="Telefone">
              <Input value={form.tutor_phone} onChange={(e) => handleChange("tutor_phone", e.target.value)} className="rounded-xl" />
            </Field>
            <Field label="E-mail">
              <Input type="email" value={form.tutor_email} onChange={(e) => handleChange("tutor_email", e.target.value)} className="rounded-xl" />
            </Field>
            <Field label="Endereço">
              <Input value={form.address} onChange={(e) => handleChange("address", e.target.value)} className="rounded-xl" />
            </Field>
          </div>
        </div>

        {/* Health */}
        <div className="bg-card rounded-2xl p-6 shadow-sm">
          <h2 className="font-heading font-bold text-foreground mb-4">🏥 Saúde</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Veterinário">
              <Input value={form.vet_name} onChange={(e) => handleChange("vet_name", e.target.value)} className="rounded-xl" />
            </Field>
            <Field label="Alergias">
              <Input value={form.allergies} onChange={(e) => handleChange("allergies", e.target.value)} className="rounded-xl" />
            </Field>
            <div className="md:col-span-2">
              <Field label="Condições Médicas">
                <Textarea value={form.medical_conditions} onChange={(e) => handleChange("medical_conditions", e.target.value)} className="rounded-xl" />
              </Field>
            </div>
            <div className="md:col-span-2">
              <Field label="Medicamentos">
                <Textarea value={form.medications} onChange={(e) => handleChange("medications", e.target.value)} placeholder="Descreva medicamentos, dosagens e horários" className="rounded-xl" />
              </Field>
            </div>
          </div>
        </div>

        {/* Routine */}
        <div className="bg-card rounded-2xl p-6 shadow-sm">
          <h2 className="font-heading font-bold text-foreground mb-4">🔄 Rotina e Comportamento</h2>
          <div className="space-y-4">
            <Field label="Rotina Alimentar">
              <Textarea value={form.feeding_routine} onChange={(e) => handleChange("feeding_routine", e.target.value)} className="rounded-xl" />
            </Field>
            <Field label="Observações de Comportamento">
              <Textarea value={form.behavior_notes} onChange={(e) => handleChange("behavior_notes", e.target.value)} className="rounded-xl" />
            </Field>
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <Button type="button" variant="outline" onClick={() => navigate("/admin/pets")} className="rounded-xl">
            Cancelar
          </Button>
          <Button type="submit" disabled={saving} className="rounded-xl font-heading font-bold">
            {saving ? "Salvando..." : isEditing ? "Salvar Alterações" : "Cadastrar Pet"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default PetForm;
