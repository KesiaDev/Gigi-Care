import { useState } from "react";
import { visitsService } from "@/services/supabaseService";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

interface VisitFormProps {
  petId: string;
  onSaved: (visit: any) => void;
  onCancel: () => void;
}

const VisitForm = ({ petId, onSaved, onCancel }: VisitFormProps) => {
  const today = new Date();
  const localDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  
  const [form, setForm] = useState({
    date: localDate,
    duration: "",
    food_status: "Normal",
    water_status: "Normal",
    evacuation_status: "Normal",
    medication_given: false,
    behavior_status: "Tranquilo",
    notes: "",
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (field: string, value: any) => setForm((p) => ({ ...p, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { pet_id: petId, ...form, duration: form.duration ? Number(form.duration) : null };
      const visit = await visitsService.create(payload);
    } catch (err: any) { alert(err.message || "Erro ao salvar visita"); }
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-background rounded-xl p-4 border border-border mb-4 space-y-4">
      <h4 className="font-heading font-bold text-foreground text-sm">Nova Visita</h4>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <div className="space-y-1">
          <label className="text-xs font-heading font-semibold text-foreground">Data</label>
          <Input type="date" value={form.date} onChange={(e) => handleChange("date", e.target.value)} className="rounded-xl text-sm" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-heading font-semibold text-foreground">Duração (min)</label>
          <Input type="number" value={form.duration} onChange={(e) => handleChange("duration", e.target.value)} placeholder="Ex: 30" className="rounded-xl text-sm" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-heading font-semibold text-foreground">Alimentação</label>
          <select value={form.food_status} onChange={(e) => handleChange("food_status", e.target.value)} className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm">
            <option>Normal</option><option>Pouco</option><option>Não comeu</option><option>Muito</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-heading font-semibold text-foreground">Água</label>
          <select value={form.water_status} onChange={(e) => handleChange("water_status", e.target.value)} className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm">
            <option>Normal</option><option>Pouco</option><option>Não bebeu</option><option>Muito</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-heading font-semibold text-foreground">Evacuação</label>
          <select value={form.evacuation_status} onChange={(e) => handleChange("evacuation_status", e.target.value)} className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm">
            <option>Normal</option><option>Diarreia</option><option>Não evacuou</option><option>Constipação</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-heading font-semibold text-foreground">Comportamento</label>
          <select value={form.behavior_status} onChange={(e) => handleChange("behavior_status", e.target.value)} className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm">
            <option>Tranquilo</option><option>Agitado</option><option>Apático</option><option>Agressivo</option><option>Ansioso</option>
          </select>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox checked={form.medication_given} onCheckedChange={(v) => handleChange("medication_given", !!v)} />
        <label className="text-sm font-heading font-semibold text-foreground">Medicação administrada</label>
      </div>
      <div className="space-y-1">
        <label className="text-xs font-heading font-semibold text-foreground">Observações</label>
        <Textarea value={form.notes} onChange={(e) => handleChange("notes", e.target.value)} className="rounded-xl text-sm" rows={2} />
      </div>
      <div className="flex gap-2 justify-end">
        <Button type="button" variant="outline" size="sm" onClick={onCancel} className="rounded-xl">Cancelar</Button>
        <Button type="submit" size="sm" disabled={saving} className="rounded-xl">{saving ? "Salvando..." : "Salvar Visita"}</Button>
      </div>
    </form>
  );
};

export default VisitForm;
