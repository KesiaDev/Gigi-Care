/**
 * PetsitterContext – Multi-tenant: provides current petsitter for the logged-in owner.
 * Used by admin panel to scope all queries to the current petsitter.
 */
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface PlanInfo {
  id: string;
  name: string;
  monthly_price: number;
  commission_percentage: number;
  pets_limit: number | null;
  features: string[] | null;
}

export interface Petsitter {
  id: string;
  name: string;
  email: string;
  slug: string;
  city: string;
  country: string;
  bio: string;
  whatsapp: string;
  instagram: string;
  logo_url: string | null;
  latitude: number | null;
  longitude: number | null;
  plan: string;
  plan_id?: string | null;
  plans?: PlanInfo | null;
}

interface PetsitterContextValue {
  petsitter: Petsitter | null;
  petsitterId: string | null;
  isLoading: boolean;
  refetch: () => Promise<void>;
  isPetsitterOwner: boolean;
}

const PetsitterContext = createContext<PetsitterContextValue | null>(null);

export function PetsitterProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [petsitter, setPetsitter] = useState<Petsitter | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPetsitter = useCallback(async () => {
    if (!user?.id) {
      setPetsitter(null);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("petsitters")
        .select("*, plans(id, name, monthly_price, commission_percentage, pets_limit, features)")
        .eq("owner_id", user.id)
        .maybeSingle();
      if (error) throw error;
      const row = data as any;
      if (row?.plans) {
        row.plans = Array.isArray(row.plans) ? row.plans[0] : row.plans;
      }
      setPetsitter(row as Petsitter | null);
    } catch {
      setPetsitter(null);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchPetsitter();
  }, [fetchPetsitter]);

  const value: PetsitterContextValue = {
    petsitter,
    petsitterId: petsitter?.id ?? null,
    isLoading,
    refetch: fetchPetsitter,
    isPetsitterOwner: !!petsitter,
  };

  return (
    <PetsitterContext.Provider value={value}>
      {children}
    </PetsitterContext.Provider>
  );
}

export function usePetsitter() {
  const ctx = useContext(PetsitterContext);
  if (!ctx) {
    throw new Error("usePetsitter must be used within PetsitterProvider");
  }
  return ctx;
}
