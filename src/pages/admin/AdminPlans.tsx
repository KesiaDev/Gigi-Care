/**
 * AdminPlans – Subscription plans page
 * Silver R$5,90 | Gold R$29,90 | Black R$59,90 – BRL
 */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, Sparkles, Zap, Crown, Star } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { plansService } from "@/services/plansService";
import { usePetsitter } from "@/contexts/PetsitterContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { formatPlanPriceBRL } from "@/utils/formatPrice";

const planIcons: Record<string, typeof Zap> = {
  Silver: Zap,
  Gold: Sparkles,
  Black: Crown,
};

const planFeatures: Record<string, string[]> = {
  Silver: [
    "Rastreamento de visitas",
    "Fotos de visitas",
    "Chat com tutor",
    "Relatórios manuais",
    "Até 5 pets",
  ],
  Gold: [
    "Tudo do Silver",
    "Mapa da caminhada",
    "Pet Story",
    "Certificado de passeio",
    "Fotos ilimitadas",
    "Push notifications",
    "Dashboard avançado",
    "Pets ilimitados",
  ],
  Black: [
    "Tudo do Gold",
    "Relatórios com IA",
    "Dashboard analítico",
    "Destaque no marketplace",
    "Pets ilimitados",
  ],
};

const AdminPlans = () => {
  const { petsitter, refetch } = usePetsitter();
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [upgradingPlanId, setUpgradingPlanId] = useState<string | null>(null);
  const { toast } = useToast();

  const currentPlanName = petsitter?.plans?.name || "Silver";
  const currentPlanId = petsitter?.plans?.id;

  useEffect(() => {
    plansService.list().then(setPlans).finally(() => setLoading(false));
  }, []);

  const handleUpgrade = async (planId: string, planName: string) => {
    if (!petsitter?.id) return;
    setUpgradingPlanId(planId);
    try {
      const { error } = await supabase
        .from("petsitters")
        .update({ plan_id: planId })
        .eq("id", petsitter.id);
      if (error) throw error;
      await refetch();
      toast({
        title: "Plano atualizado!",
        description: `Você agora está no plano ${planName}.`,
      });
    } catch (err: any) {
      toast({
        title: "Erro ao atualizar",
        description: err.message || "Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setUpgradingPlanId(null);
    }
  };

  const planOrder = ["Silver", "Gold", "Black"];
  const sortedPlans = [...plans].sort(
    (a, b) => planOrder.indexOf(a.name) - planOrder.indexOf(b.name)
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-card rounded animate-pulse" />
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-card rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Link
          to="/admin/dashboard"
          className="text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">
            Planos de Assinatura
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Escolha o plano ideal para o seu negócio
          </p>
        </div>
      </div>

      {/* Comparison table */}
      <div className="overflow-x-auto">
        <h2 className="text-lg font-heading font-bold text-foreground mb-4">Comparativo de planos</h2>
        <table className="w-full min-w-[500px] border-collapse bg-card rounded-2xl overflow-hidden shadow-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left p-4 font-heading font-semibold text-foreground">Recurso</th>
              <th className="text-center p-4 font-heading font-semibold text-foreground">Silver</th>
              <th className="text-center p-4 font-heading font-semibold text-foreground">Gold</th>
              <th className="text-center p-4 font-heading font-semibold text-foreground">Black</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            <tr className="border-b border-border">
              <td className="p-4 text-muted-foreground">Pets</td>
              <td className="p-4 text-center font-heading font-semibold">5</td>
              <td className="p-4 text-center font-heading font-semibold">∞</td>
              <td className="p-4 text-center font-heading font-semibold">∞</td>
            </tr>
            <tr className="border-b border-border">
              <td className="p-4 text-muted-foreground">Fotos</td>
              <td className="p-4 text-center text-primary"><Check className="w-5 h-5 inline" /></td>
              <td className="p-4 text-center text-primary">Ilimitadas</td>
              <td className="p-4 text-center text-primary">Ilimitadas</td>
            </tr>
            <tr className="border-b border-border">
              <td className="p-4 text-muted-foreground">Pet Story</td>
              <td className="p-4 text-center text-muted-foreground">—</td>
              <td className="p-4 text-center text-primary"><Check className="w-5 h-5 inline" /></td>
              <td className="p-4 text-center text-primary"><Check className="w-5 h-5 inline" /></td>
            </tr>
            <tr className="border-b border-border">
              <td className="p-4 text-muted-foreground">Mapa da caminhada</td>
              <td className="p-4 text-center text-muted-foreground">—</td>
              <td className="p-4 text-center text-primary"><Check className="w-5 h-5 inline" /></td>
              <td className="p-4 text-center text-primary"><Check className="w-5 h-5 inline" /></td>
            </tr>
            <tr className="border-b border-border">
              <td className="p-4 text-muted-foreground">Relatório com IA</td>
              <td className="p-4 text-center text-muted-foreground">—</td>
              <td className="p-4 text-center text-muted-foreground">—</td>
              <td className="p-4 text-center text-primary"><Check className="w-5 h-5 inline" /></td>
            </tr>
            <tr>
              <td className="p-4 text-muted-foreground">Preço/mês</td>
              <td className="p-4 text-center font-heading font-semibold">R$5,90</td>
              <td className="p-4 text-center font-heading font-semibold">R$29,90</td>
              <td className="p-4 text-center font-heading font-semibold">R$59,90</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 className="text-lg font-heading font-bold text-foreground mt-10 mb-4">Escolha seu plano</h2>
      <div className="grid gap-6 md:grid-cols-3">
        {sortedPlans.map((plan) => {
          const Icon = planIcons[plan.name] || Zap;
          const isCurrent = plan.id === currentPlanId;
          const isRecommended = plan.name === "Gold";
          const features = planFeatures[plan.name] || [];
          const price = formatPlanPriceBRL(Number(plan.monthly_price));

          return (
            <Card
              key={plan.id}
              className={`relative overflow-hidden ${
                isCurrent ? "ring-2 ring-primary" : ""
              } ${isRecommended ? "ring-2 ring-amber-500/80 shadow-lg" : ""}`}
            >
              {isCurrent ? (
                <Badge className="absolute top-3 right-3 rounded-xl">
                  Plano atual
                </Badge>
              ) : isRecommended ? (
                <Badge className="absolute top-3 right-3 rounded-xl bg-amber-500 text-amber-950 gap-1">
                  <Star className="w-3 h-3" /> Recomendado
                </Badge>
              ) : null}
              <CardHeader className="pb-2">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-2">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription className="text-2xl font-heading font-bold text-foreground mt-1">
                  {price}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  {features.map((f) => (
                    <li
                      key={f}
                      className="flex items-center gap-2 text-sm text-foreground"
                    >
                      <Check className="w-4 h-4 text-primary flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full rounded-xl"
                  variant={isCurrent ? "outline" : isRecommended ? "default" : "outline"}
                  disabled={isCurrent || upgradingPlanId !== null}
                  onClick={() => handleUpgrade(plan.id, plan.name)}
                >
                  {upgradingPlanId === plan.id
                    ? "Atualizando..."
                    : isCurrent
                    ? "Plano atual"
                    : "Assinar plano"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default AdminPlans;
