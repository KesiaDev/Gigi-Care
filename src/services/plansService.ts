/**
 * plansService – Fetch subscription plans from Supabase
 */
import { supabase } from "@/integrations/supabase/client";

export interface Plan {
  id: string;
  name: string;
  monthly_price: number;
  commission_percentage: number;
  pets_limit: number | null;
  features: string[] | null;
  created_at: string;
}

export const plansService = {
  list: async (): Promise<Plan[]> => {
    const { data, error } = await supabase
      .from("plans")
      .select("*")
      .order("monthly_price", { ascending: true });
    if (error) throw error;
    return (data || []) as Plan[];
  },

  getById: async (id: string): Promise<Plan | null> => {
    const { data, error } = await supabase
      .from("plans")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return data as Plan | null;
  },
};
