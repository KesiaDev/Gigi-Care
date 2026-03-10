/**
 * Fluxo de agendamento – /petsitter/:slug/agendar
 * Tutor seleciona pet, data, horário e confirma
 */
import { useEffect, useState } from "react";
import { useParams, useSearchParams, Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Calendar, Clock, PawPrint } from "lucide-react";
import { toast } from "sonner";
import { notificationsService } from "@/services/supabaseService";
import { createPayment, createPaymentIntent } from "@/services/paymentService";
import { formatPriceBRL } from "@/utils/formatPrice";
import sitterConfig, { AGENDA_HOURS } from "@/config/sitter";

const PetsitterBooking = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const urlDate = searchParams.get("date") || "";
  const urlTime = searchParams.get("time") || "09:00";
  const [petsitter, setPetsitter] = useState<any>(null);
  const [pets, setPets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    pet_id: "",
    date: urlDate,
    time: AGENDA_HOURS.includes(urlTime) ? urlTime : "09:00",
    service_type: "visita",
    notes: "",
    price: 30,
    payment_type: "platform" as "direct" | "platform",
  });

  useEffect(() => {
    if (urlDate && AGENDA_HOURS.includes(urlTime)) {
      setForm((f) => ({ ...f, date: urlDate, time: urlTime }));
    }
  }, [urlDate, urlTime]);

  useEffect(() => {
    if (!slug || !user) return;
    (async () => {
      const { data: ps, error: psErr } = await supabase
        .from("petsitters")
        .select("id, name, slug, plans(id, name, commission_percentage)")
        .eq("slug", slug)
        .maybeSingle();

      if (psErr || !ps) {
        setLoading(false);
        return;
      }
      const plan = (ps as any).plans;
      if (plan && Array.isArray(plan)) (ps as any).plans = plan[0];
      setPetsitter(ps);

      const { data: petsData } = await supabase
        .from("pets")
        .select("id, name, photo_url, species")
        .eq("petsitter_id", ps.id)
        .eq("tutor_email", user.email!);

      setPets(petsData || []);
    })().finally(() => setLoading(false));
  }, [slug, user]);

  useEffect(() => {
    if (!isAuthenticated && !user) return;
    if (isAuthenticated === false && user === null) {
      navigate("/login/tutor?redirect=/petsitter/" + slug + "/agendar");
    }
  }, [isAuthenticated, user, navigate, slug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!petsitter || !form.pet_id || !form.date || !form.time) {
      toast.error("Preencha pet, data e horário");
      return;
    }
    setSubmitting(true);
    try {
      const email = user!.email!;

      let { data: tutor } = await supabase
        .from("tutors")
        .select("id")
        .eq("petsitter_id", petsitter.id)
        .eq("email", email)
        .maybeSingle();

      if (!tutor) {
        const { data: inserted, error: insErr } = await supabase
          .from("tutors")
          .insert({ petsitter_id: petsitter.id, email, name: user!.user_metadata?.full_name || "" })
          .select("id")
          .single();
        if (insErr) throw insErr;
        tutor = inserted;
      }

      const amount = Number(form.price) || 0;
      const paymentType = form.payment_type || "platform";

      const { data: booking, error: bookErr } = await supabase
        .from("bookings")
        .insert({
          petsitter_id: petsitter.id,
          tutor_id: tutor!.id,
          pet_id: form.pet_id,
          date: form.date,
          time: form.time,
          service_type: form.service_type,
          price: amount,
          status: "pending",
          notes: form.notes || null,
          payment_type: paymentType,
          payment_status: paymentType === "direct" ? "pending" : "pending",
          payment_method: paymentType === "platform" ? "pix" : null,
        })
        .select("id")
        .single();

      if (bookErr) throw bookErr;

      const { id: paymentId } = await createPayment({
        bookingId: booking.id,
        amount,
        tutorId: tutor!.id,
        petsitterId: petsitter.id,
        paymentType,
        paymentMethod: paymentType === "platform" ? "pix" : undefined,
      });

      if (paymentType === "platform" && amount > 0) {
        try {
          const result = await createPaymentIntent(paymentId, amount, email);
          if (result.checkoutUrl) {
            window.location.href = result.checkoutUrl;
            return;
          }
          if (result.pixQrCode) {
            toast.info("PIX gerado. Complete o pagamento para confirmar o agendamento.");
          }
        } catch {
          toast.warning("Pagamento via plataforma indisponível. O agendamento foi criado; a pet sitter confirmará o pagamento.");
        }
      }

      const pet = pets.find((p) => p.id === form.pet_id);
      await notificationsService.createForPet(
        form.pet_id,
        email,
        "booking",
        "Novo agendamento 📅",
        `Agendamento solicitado para ${pet?.name || "pet"} em ${new Date(form.date).toLocaleDateString("pt-BR")} às ${form.time}. A ${sitterConfig.sitterName} vai confirmar em breve.`
      );

      toast.success(`Agendamento solicitado! A ${sitterConfig.sitterName} será notificada.`);
      navigate("/tutor");
    } catch (err: any) {
      toast.error(err.message || "Erro ao criar agendamento");
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 flex items-center justify-center min-h-[40vh]">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 flex items-center justify-center min-h-[50vh]">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!petsitter) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 text-center py-16">
          <p className="font-heading font-bold text-foreground">Pet Sitter não encontrada</p>
          <Link to="/petsitters" className="text-primary font-heading font-semibold mt-4 inline-block hover:underline">
            Buscar pet sitters →
          </Link>
        </div>
      </div>
    );
  }

  if (pets.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 max-w-md mx-auto px-4">
          <Card>
            <CardHeader>
              <CardTitle>Agendar visita</CardTitle>
              <CardDescription>
                Você ainda não tem pets cadastrados com {petsitter.name}. Entre em contato para cadastrar seu pet antes de agendar.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link to={`/petsitter/${slug}`}>
                <Button variant="outline" className="rounded-xl">Voltar ao perfil</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const minDate = new Date().toISOString().slice(0, 10);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-16 px-4 max-w-md mx-auto">
        <div className="mb-6">
          <Link to={`/petsitter/${slug}`} className="text-sm text-muted-foreground hover:text-foreground">
            ← Voltar ao perfil de {petsitter.name}
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Agendar visita
            </CardTitle>
            <CardDescription>Preencha os dados para solicitar o agendamento</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Pet</Label>
                <select
                  value={form.pet_id}
                  onChange={(e) => setForm((f) => ({ ...f, pet_id: e.target.value }))}
                  required
                  className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm"
                >
                  <option value="">Selecione</option>
                  {pets.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.species})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label>Data</Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                  min={minDate}
                  required
                  className="rounded-xl"
                />
              </div>

              <div className="space-y-2">
                <Label>Horário</Label>
                <select
                  value={form.time}
                  onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
                  className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm"
                >
                  {AGENDA_HOURS.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label>Valor da visita (R$)</Label>
                <Input
                  type="number"
                  min={0}
                  step={0.01}
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) || 0 }))}
                  className="rounded-xl"
                />
              </div>

              <div className="space-y-3">
                <Label>Forma de pagamento</Label>
                <div className="space-y-2">
                  <label
                    className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                      form.payment_type === "direct" ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment_type"
                      value="direct"
                      checked={form.payment_type === "direct"}
                      onChange={() => setForm((f) => ({ ...f, payment_type: "direct" }))}
                      className="mt-1"
                    />
                    <div>
                      <p className="font-heading font-semibold text-foreground">Pagar direto à pet sitter</p>
                      <p className="text-xs text-muted-foreground">Acordar pagamento com {petsitter.name} fora da plataforma</p>
                    </div>
                  </label>
                  <label
                    className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                      form.payment_type === "platform" ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment_type"
                      value="platform"
                      checked={form.payment_type === "platform"}
                      onChange={() => setForm((f) => ({ ...f, payment_type: "platform" }))}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-heading font-semibold text-foreground">Pagar pelo GigiCare</p>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">Recomendado</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Pagamento processado com segurança pelo GigiCare e liberado para a pet sitter após a visita.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              <div className="bg-muted/50 rounded-xl p-4 space-y-2 text-sm">
                <p className="font-heading font-semibold text-foreground">Resumo</p>
                <div className="flex justify-between text-muted-foreground">
                  <span>Valor da visita</span>
                  <span className="font-heading font-semibold text-foreground">
                    {formatPriceBRL(Number(form.price) || 0)}
                  </span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Pagamento</span>
                  <span className="font-heading font-semibold text-foreground">
                    {form.payment_type === "direct" ? "Direto à pet sitter" : "Pelo GigiCare"}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Observações (opcional)</Label>
                <Input
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Alguma informação adicional?"
                  className="rounded-xl"
                />
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl gap-2"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <PawPrint className="w-4 h-4" />}
                Confirmar agendamento
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PetsitterBooking;
