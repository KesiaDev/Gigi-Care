/**
 * Onboarding de Petsitter – Fluxo completo de cadastro
 * 1. Criar conta (email, senha)
 * 2. Criar perfil petsitter
 * 3. Redirecionar para painel admin
 */
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowRight, ArrowLeft, PawPrint } from "lucide-react";
import { toast } from "sonner";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const PetsitterOnboarding = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
    name: "",
    city: "",
    country: "BR",
    bio: "",
    whatsapp: "",
    instagram: "",
    logo_url: "",
    latitude: "",
    longitude: "",
    plan: "free",
  });

  const handleStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error("Preencha e-mail e senha");
      return;
    }
    setLoading(true);
    try {
      await signup(form.email, form.password);
      toast.success("Conta criada! Complete seu perfil.");
      setStep(2);
    } catch (err: any) {
      toast.error(err.message || "Erro ao criar conta");
    } finally {
      setLoading(false);
    }
  };

  const handleStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name?.trim()) {
      toast.error("Nome é obrigatório");
      return;
    }
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Faça login primeiro");
        setStep(1);
        setLoading(false);
        return;
      }

      let slug = slugify(form.name);
      const { data: existing } = await supabase
        .from("petsitters")
        .select("id")
        .eq("slug", slug)
        .maybeSingle();
      if (existing) slug = `${slug}-${Math.random().toString(36).slice(2, 8)}`;

      const { error } = await supabase.from("petsitters").insert({
        owner_id: user.id,
        name: form.name.trim(),
        email: form.email,
        slug,
        city: form.city?.trim() || "",
        country: form.country || "BR",
        bio: form.bio?.trim() || "",
        whatsapp: form.whatsapp?.replace(/\D/g, "") || "",
        instagram: form.instagram?.trim() || "",
        logo_url: form.logo_url?.trim() || null,
        latitude: form.latitude ? parseFloat(form.latitude) : null,
        longitude: form.longitude ? parseFloat(form.longitude) : null,
        plan: form.plan || "free",
      });

      if (error) throw error;
      toast.success("Perfil criado! Redirecionando ao painel...");
      navigate("/admin/dashboard", { replace: true });
      window.location.reload();
    } catch (err: any) {
      toast.error(err.message || "Erro ao criar perfil");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-primary font-heading font-bold text-lg mb-4">
            <PawPrint className="w-6 h-6" />
            GigiCare
          </Link>
          <h1 className="text-2xl font-heading font-bold text-foreground">
            {step === 1 ? "Criar conta" : "Seu perfil de Pet Sitter"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {step === 1 ? "Passo 1 de 2" : "Passo 2 de 2"}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {step === 1 ? "Dados de acesso" : "Informações do perfil"}
            </CardTitle>
            <CardDescription>
              {step === 1
                ? "Use um e-mail que você acessa com frequência."
                : "Esses dados aparecerão no seu perfil público."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {step === 1 ? (
              <form onSubmit={handleStep1} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="seu@email.com"
                    required
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Senha</Label>
                  <Input
                    id="password"
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                    placeholder="Mínimo 6 caracteres"
                    required
                    minLength={6}
                    className="rounded-xl"
                  />
                </div>
                <Button type="submit" disabled={loading} className="w-full rounded-xl gap-2">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                  Continuar
                </Button>
              </form>
            ) : (
              <form onSubmit={handleStep2} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome completo *</Label>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Maria Silva"
                    required
                    className="rounded-xl"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">Cidade</Label>
                    <Input
                      id="city"
                      value={form.city}
                      onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                      placeholder="Londrina"
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country">País</Label>
                    <Input
                      id="country"
                      value={form.country}
                      onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
                      placeholder="BR"
                      className="rounded-xl"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio (opcional)</Label>
                  <Textarea
                    id="bio"
                    value={form.bio}
                    onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                    placeholder="Conte um pouco sobre você e sua experiência com pets..."
                    rows={3}
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="whatsapp">WhatsApp (com DDI)</Label>
                  <Input
                    id="whatsapp"
                    value={form.whatsapp}
                    onChange={(e) => setForm((f) => ({ ...f, whatsapp: e.target.value }))}
                    placeholder="5543999999999"
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="instagram">Instagram</Label>
                  <Input
                    id="instagram"
                    value={form.instagram}
                    onChange={(e) => setForm((f) => ({ ...f, instagram: e.target.value }))}
                    placeholder="https://instagram.com/seu_usuario"
                    className="rounded-xl"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="rounded-xl gap-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Voltar
                  </Button>
                  <Button type="submit" disabled={loading} className="flex-1 rounded-xl gap-2">
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Finalizar"}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Já tem conta?{" "}
          <Link to="/login/admin" className="text-primary font-heading font-semibold hover:underline">
            Fazer login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default PetsitterOnboarding;
