/**
 * loyaltyService – Loyalty program for Gold/Black plans
 * Rule: 15 completed visits per month → 1 free visit reward
 */
import { supabase } from "@/integrations/supabase/client";
import { canUseLoyaltyProgram } from "@/utils/planAccess";

const VISITS_FOR_REWARD = 15;

export interface LoyaltyCard {
  id: string;
  petsitter_id: string;
  month: number;
  year: number;
  visits_completed: number;
  reward_available: boolean;
  reward_used: boolean;
}

export async function getOrCreateLoyaltyCard(
  petsitterId: string,
  month: number,
  year: number
): Promise<LoyaltyCard | null> {
  const { data: ps } = await supabase
    .from("petsitters")
    .select("plan_id, plans(name)")
    .eq("id", petsitterId)
    .single();
  if (!canUseLoyaltyProgram(ps?.plans || null)) return null;

  const { data: existing } = await supabase
    .from("loyalty_cards")
    .select("*")
    .eq("petsitter_id", petsitterId)
    .eq("month", month)
    .eq("year", year)
    .maybeSingle();

  if (existing) return existing as LoyaltyCard;

  const { data: inserted, error } = await supabase
    .from("loyalty_cards")
    .insert({
      petsitter_id: petsitterId,
      month,
      year,
      visits_completed: 0,
      reward_available: false,
      reward_used: false,
    } as any)
    .select()
    .single();
  if (error) return null;
  return inserted as LoyaltyCard;
}

export async function incrementLoyaltyVisits(
  petsitterId: string,
  visitId: string
): Promise<{ rewardUnlocked: boolean }> {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const card = await getOrCreateLoyaltyCard(petsitterId, month, year);
  if (!card) return { rewardUnlocked: false };

  const newCount = card.visits_completed + 1;
  const rewardAvailable = newCount >= VISITS_FOR_REWARD && !card.reward_used;

  await supabase
    .from("loyalty_cards")
    .update({
      visits_completed: newCount,
      reward_available: rewardAvailable,
      updated_at: new Date().toISOString(),
    } as any)
    .eq("id", card.id);

  return { rewardUnlocked: rewardAvailable };
}

export async function useLoyaltyReward(
  petsitterId: string,
  month: number,
  year: number
): Promise<boolean> {
  const { data: card } = await supabase
    .from("loyalty_cards")
    .select("*")
    .eq("petsitter_id", petsitterId)
    .eq("month", month)
    .eq("year", year)
    .eq("reward_available", true)
    .maybeSingle();

  if (!card) return false;

  await supabase
    .from("loyalty_cards")
    .update({
      reward_used: true,
      reward_available: false,
      updated_at: new Date().toISOString(),
    } as any)
    .eq("id", card.id);

  return true;
}

export async function getLoyaltyProgress(
  petsitterId: string
): Promise<{ visitsThisMonth: number; progress: number; remainingToReward: number; rewardAvailable: boolean }> {
  const now = new Date();
  const card = await getOrCreateLoyaltyCard(petsitterId, now.getMonth() + 1, now.getFullYear());
  if (!card) {
    return { visitsThisMonth: 0, progress: 0, remainingToReward: VISITS_FOR_REWARD, rewardAvailable: false };
  }
  const remaining = Math.max(0, VISITS_FOR_REWARD - card.visits_completed);
  const progress = Math.min(100, (card.visits_completed / VISITS_FOR_REWARD) * 100);
  return {
    visitsThisMonth: card.visits_completed,
    progress,
    remainingToReward: remaining,
    rewardAvailable: card.reward_available,
  };
}
