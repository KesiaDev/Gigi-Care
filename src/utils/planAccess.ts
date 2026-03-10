/**
 * planAccess – Verificação de funcionalidades por plano
 * Silver: visit tracking, photos, chat, manual reports | 5 pets
 * Gold: + walk map, Pet Story, certificate, unlimited photos, push, dashboard | unlimited
 * Black: + AI reports, analytics, featured marketplace | unlimited
 */
export type PlanSlug = "silver" | "gold" | "black";

export interface Plan {
  id: string;
  name: string;
  slug?: PlanSlug;
  monthly_price: number;
  commission_percentage?: number;
  pets_limit: number | null; // null = unlimited
  features?: string[];
  ai_reports?: boolean;
  analytics?: boolean;
  featured_marketplace?: boolean;
}

const PLAN_SLUGS: PlanSlug[] = ["silver", "gold", "black"];

export function planSlugFromName(name: string): PlanSlug {
  const lower = name.toLowerCase();
  if (lower.includes("black")) return "black";
  if (lower.includes("gold")) return "gold";
  return "silver";
}

export function getPlanSlug(plan: Plan | { name?: string; slug?: string } | string | null): PlanSlug {
  if (!plan) return "silver";
  if (typeof plan === "string") {
    const p = plan.toLowerCase();
    return PLAN_SLUGS.includes(p as PlanSlug) ? (p as PlanSlug) : "silver";
  }
  if ((plan as any).slug && PLAN_SLUGS.includes((plan as any).slug as PlanSlug)) return (plan as any).slug;
  return planSlugFromName(plan.name || "Silver");
}

/**
 * Silver: sem Pet Story
 * Gold+: Pet Story
 */
export function canUsePetStory(plan: Plan | { name?: string; slug?: string } | null): boolean {
  const slug = getPlanSlug(plan);
  return slug === "gold" || slug === "black";
}

/**
 * Silver: sem mapa da caminhada
 * Gold+: mapa da caminhada
 */
export function canUseWalkMap(plan: Plan | { name?: string; slug?: string } | null): boolean {
  const slug = getPlanSlug(plan);
  return slug === "gold" || slug === "black";
}

/**
 * Silver: sem relatório com IA
 * Gold/Black: relatório com IA
 */
export function canUseAIReport(plan: Plan | { name?: string; slug?: string } | null): boolean {
  const slug = getPlanSlug(plan);
  return slug === "gold" || slug === "black";
}

/**
 * Silver: máximo 5 pets
 * Gold/Black: ilimitado
 */
export function canCreateMorePets(
  plan: Plan | { name?: string; slug?: string; pets_limit?: number | null } | null,
  currentPetCount: number
): boolean {
  if (!plan) return currentPetCount < 5;
  const slug = getPlanSlug(plan);
  if (slug === "gold" || slug === "black") return true;
  const limit = (plan as any).pets_limit;
  if (limit === null || limit === undefined) return currentPetCount < 5;
  return currentPetCount < limit;
}

/**
 * Silver: sem certificado
 * Gold+: certificado
 */
export function canUseCertificate(plan: Plan | { name?: string; slug?: string } | null): boolean {
  const slug = getPlanSlug(plan);
  return slug === "gold" || slug === "black";
}

/**
 * Black: destaque no marketplace
 */
export function hasMarketplaceBoost(plan: Plan | { name?: string; slug?: string } | null): boolean {
  const slug = getPlanSlug(plan);
  return slug === "black";
}

/**
 * Black: analytics
 */
export function canUseAnalytics(plan: Plan | { name?: string; slug?: string } | null): boolean {
  const slug = getPlanSlug(plan);
  return slug === "black";
}

/**
 * Gold/Black: loyalty program (15 visits → 1 free reward)
 */
export function canUseLoyaltyProgram(plan: Plan | { name?: string; slug?: string } | null): boolean {
  const slug = getPlanSlug(plan);
  return slug === "gold" || slug === "black";
}
