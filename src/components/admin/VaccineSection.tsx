import { useState } from "react";
import { Syringe, Plus, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

interface VaccineSectionProps {
  petId: string;
  vaccines: any[];
  onVaccinesChange: (vaccines: any[]) => void;
  readOnly?: boolean;
}

const VaccineSection = ({ petId, vaccines, onVaccinesChange, readOnly = false }: VaccineSectionProps) => {
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", date_administered: new Date().toISOString().slice(0, 10), expiration_date: "", notes: "" });
  const { toast } = useToast();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) return;
    setSaving(true);
    try {
      const payload: any = { pet_id: petId, name: form.name, date_administered: form.date_administered, notes: form.notes };
      if (form.expiration_date) payload.expiration_date = form.expiration_date;
      const { data, error } = await supabase.from("vaccines").insert(payload).select().single();
      if (error) throw error;
      onVaccinesChange([data, ...vaccines]);
      setShowForm(false);
      setForm({ name: "", date_administered: new Date().toISOString().slice(0, 10), expiration_date: "", notes: "" });
      toast({ title: "Vacina registrada! 💉" });
    } catch (err: any) {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    }
    setSaving(false);
  };

  const isExpired = (date: string) => date && new Date(date) < new Date();
  const isExpiringSoon = (date: string) => {
    if (!date) return false;
    const diff = (new Date(date).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    return diff > 0 && diff <= 30;
  };

  return (
    <div className="bg-card rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-bold text-foreground text-lg flex items-center gap-2">
          <Syringe className="w-5 h-5 text-primary" /> Vacinas
        </h3>
        {!readOnly && (
          <Button size="sm" className="rounded-xl" onClick={() => setShowForm(!showForm)}>
            <Plus className="w-4 h-4 mr-1" /> Adicionar
          </Button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="bg-background rounded-xl p-4 border border-border mb-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-heading font-semibold text-foreground">Nome da vacina*</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex: V10, Raiva" className="rounded-xl text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-heading font-semibold text-foreground">Data aplicação</label>
              <Input type="date" value={form.date_administered} onChange={(e) => setForm({ ...form, date_administered: e.target.value })} className="rounded-xl text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-heading font-semibold text-foreground">Vencimento</label>
              <Input type="date" value={form.expiration_date} onChange={(e) => setForm({ ...form, expiration_date: e.target.value })} className="rounded-xl text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-heading font-semibold text-foreground">Observações</label>
              <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="rounded-xl text-sm" />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" size="sm" onClick={() => setShowForm(false)} className="rounded-xl">Cancelar</Button>
            <Button type="submit" size="sm" disabled={saving} className="rounded-xl">{saving ? "Salvando..." : "Salvar"}</Button>
          </div>
        </form>
      )}

      {vaccines.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-6">Nenhuma vacina registrada</p>
      ) : (
        <div className="space-y-2">
          {vaccines.map((v: any) => (
            <div key={v.id} className="bg-background rounded-xl p-3 border border-border flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                isExpired(v.expiration_date) ? "bg-destructive/10" : isExpiringSoon(v.expiration_date) ? "bg-yellow-100" : "bg-green-100"
              }`}>
                {isExpired(v.expiration_date) ? <AlertTriangle className="w-5 h-5 text-destructive" /> : <Syringe className={`w-5 h-5 ${isExpiringSoon(v.expiration_date) ? "text-yellow-700" : "text-green-700"}`} />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-heading font-bold text-foreground">{v.name}</p>
                <p className="text-xs text-muted-foreground">
                  Aplicada: {new Date(v.date_administered).toLocaleDateString("pt-BR")}
                  {v.expiration_date && (
                    <span className={isExpired(v.expiration_date) ? " text-destructive font-bold" : isExpiringSoon(v.expiration_date) ? " text-yellow-700 font-bold" : ""}>
                      {" • "}Vence: {new Date(v.expiration_date).toLocaleDateString("pt-BR")}
                      {isExpired(v.expiration_date) && " ⚠️ VENCIDA"}
                      {isExpiringSoon(v.expiration_date) && " ⏰ Vence em breve"}
                    </span>
                  )}
                </p>
                {v.notes && <p className="text-xs text-muted-foreground italic mt-0.5">{v.notes}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VaccineSection;
