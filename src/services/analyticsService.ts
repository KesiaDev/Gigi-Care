/**
 * analyticsService – Platform metrics and event logging
 */
import { supabase } from "@/integrations/supabase/client";

export interface PlatformMetricsRow {
  date: string;
  new_petsitters: number;
  new_tutors: number;
  visits_completed: number;
  bookings_created: number;
  payments_volume: number;
}

async function incrementMetric(
  date: string,
  field: "visits_completed" | "bookings_created" | "new_petsitters" | "new_tutors" | "payments_volume",
  delta: number = 1
): Promise<void> {
  const d = date.slice(0, 10);
  await supabase.rpc("increment_platform_metric", {
    p_date: d,
    p_field: field,
    p_delta: delta,
  });
}

export const analyticsService = {
  logVisitCompleted: async (): Promise<void> => {
    const date = new Date().toISOString().slice(0, 10);
    await incrementMetric(date, "visits_completed");
  },

  logBookingCreated: async (): Promise<void> => {
    const date = new Date().toISOString().slice(0, 10);
    await incrementMetric(date, "bookings_created");
  },

  logReportGenerated: async (): Promise<void> => {
    // Reports correlate with visits; no separate metric for now
  },

  logNewPetsitter: async (): Promise<void> => {
    const date = new Date().toISOString().slice(0, 10);
    await incrementMetric(date, "new_petsitters");
  },

  logNewTutor: async (): Promise<void> => {
    const date = new Date().toISOString().slice(0, 10);
    await incrementMetric(date, "new_tutors");
  },

  logPaymentVolume: async (amount: number): Promise<void> => {
    const date = new Date().toISOString().slice(0, 10);
    await incrementMetric(date, "payments_volume", amount);
  },

  getMetrics: async (startDate: string, endDate: string): Promise<PlatformMetricsRow[]> => {
    const { data, error } = await supabase
      .from("platform_metrics")
      .select("*")
      .gte("date", startDate)
      .lte("date", endDate)
      .order("date", { ascending: true });
    if (error) return [];
    return (data || []) as PlatformMetricsRow[];
  },
};
