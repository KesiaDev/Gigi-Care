import { supabase } from "@/integrations/supabase/client";

// ==========================================
// PETS
// ==========================================
export const petsService = {
  list: async () => {
    const { data, error } = await supabase
      .from("pets")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },

  get: async (id: string) => {
    const { data, error } = await supabase
      .from("pets")
      .select("*")
      .eq("id", id)
      .single();
    if (error) throw error;
    return data;
  },

  create: async (pet: any) => {
    const { data, error } = await supabase
      .from("pets")
      .insert(pet)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  update: async (id: string, pet: any) => {
    const { data, error } = await supabase
      .from("pets")
      .update(pet)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  delete: async (id: string) => {
    const { data, error } = await supabase
      .from("pets")
      .delete()
      .eq("id", id)
      .select("id");
    if (error) throw error;
    if (!data || data.length === 0) {
      throw new Error("Pet não encontrado ou você não tem permissão para excluí-lo.");
    }
  },
};

// ==========================================
// VISITS
// ==========================================
export const visitsService = {
  list: async (petId: string) => {
    const { data, error } = await supabase
      .from("visits")
      .select("*")
      .eq("pet_id", petId)
      .order("date", { ascending: false });
    if (error) throw error;
    return data;
  },

  create: async (visit: any) => {
    const { data, error } = await supabase
      .from("visits")
      .insert(visit)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
  
  update: async (visitId: string, data: any) => {
    const { data: updated, error } = await supabase
      .from("visits")
      .update(data)
      .eq("id", visitId)
      .select()
      .single();
    if (error) throw error;
    return updated;
  },

  delete: async (visitId: string) => {
    const { error } = await supabase
      .from("visits")
      .delete()
      .eq("id", visitId);
    if (error) throw error;
  },

  updateLiveStatus: async (visitId: string, liveStatus: string | null) => {
    const { data, error } = await supabase
      .from("visits")
      .update({ live_status: liveStatus } as any)
      .eq("id", visitId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};

// ==========================================
// VISIT SESSIONS (GPS check-in/out)
// ==========================================
export const visitSessionsService = {
  getByVisit: async (visitId: string) => {
    const { data, error } = await supabase
      .from("visit_sessions")
      .select("*")
      .eq("visit_id", visitId)
      .order("start_time", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  start: async (visitId: string, petsitterId: string, startTime: string, lat?: number, lng?: number) => {
    const { data, error } = await supabase
      .from("visit_sessions")
      .insert({
        visit_id: visitId,
        petsitter_id: petsitterId,
        start_time: startTime,
        start_lat: lat ?? null,
        start_lng: lng ?? null,
      } as any)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  finish: async (sessionId: string, endTime: string, lat?: number, lng?: number) => {
    const { data, error } = await supabase
      .from("visit_sessions")
      .update({ end_time: endTime, end_lat: lat ?? null, end_lng: lng ?? null } as any)
      .eq("id", sessionId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};

// ==========================================
// VISIT EVENTS (timeline)
// ==========================================
export const visitEventsService = {
  listByVisit: async (visitId: string) => {
    const { data, error } = await supabase
      .from("visit_events")
      .select("*")
      .eq("visit_id", visitId)
      .order("created_at", { ascending: true });
    if (error) throw error;
    return data || [];
  },

  create: async (event: {
    visit_id: string;
    petsitter_id: string;
    event_type: "checkin" | "photo" | "feeding" | "walk" | "note" | "checkout" | "walk_start" | "walk_end";
    description?: string;
    photo_url?: string;
  }) => {
    const { data, error } = await supabase
      .from("visit_events")
      .insert(event as any)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};

// ==========================================
// WALK TRACKS (mapa da caminhada)
// ==========================================
export const walkTracksService = {
  listByVisit: async (visitId: string) => {
    const { data, error } = await supabase
      .from("walk_tracks")
      .select("*")
      .eq("visit_id", visitId)
      .order("timestamp", { ascending: true });
    if (error) throw error;
    return data || [];
  },

  insert: async (visitId: string, petsitterId: string, latitude: number, longitude: number) => {
    const { data, error } = await supabase
      .from("walk_tracks")
      .insert({
        visit_id: visitId,
        petsitter_id: petsitterId,
        latitude,
        longitude,
        timestamp: new Date().toISOString(),
      } as any)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};

// ==========================================
// LIVE WALK POSITIONS (rastreamento em tempo real)
// ==========================================
export const liveWalkPositionService = {
  upsert: async (visitId: string, petsitterId: string, latitude: number, longitude: number) => {
    const { error } = await supabase
      .from("live_walk_positions")
      .upsert(
        {
          visit_id: visitId,
          petsitter_id: petsitterId,
          latitude,
          longitude,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "visit_id" }
      );
    if (error) throw error;
  },
  delete: async (visitId: string) => {
    const { error } = await supabase.from("live_walk_positions").delete().eq("visit_id", visitId);
    if (error) throw error;
  },
  getByVisit: async (visitId: string) => {
    const { data, error } = await supabase
      .from("live_walk_positions")
      .select("*")
      .eq("visit_id", visitId)
      .maybeSingle();
    if (error) throw error;
    return data;
  },
};

// ==========================================
// VISIT REPORTS
// ==========================================
export const visitReportsService = {
  getByVisit: async (visitId: string) => {
    const { data, error } = await supabase
      .from("visit_reports")
      .select("*")
      .eq("visit_id", visitId)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  create: async (report: {
    visit_id: string;
    petsitter_id: string;
    feeding_status?: string;
    behavior?: string;
    walk_done?: boolean;
    notes?: string;
    ai_generated?: boolean;
    ai_summary?: string;
  }) => {
    const { data, error } = await supabase
      .from("visit_reports")
      .insert(report as any)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};

// ==========================================
// DOCUMENTS
// ==========================================
export const documentsService = {
  list: async (petId: string) => {
    const { data, error } = await supabase
      .from("documents")
      .select("*")
      .eq("pet_id", petId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
};

// ==========================================
// WEIGHT HISTORY
// ==========================================
export const weightService = {
  list: async (petId: string) => {
    const { data, error } = await supabase
      .from("weight_history")
      .select("*")
      .eq("pet_id", petId)
      .order("recorded_at", { ascending: true });
    if (error) throw error;
    return data;
  },
};

// ==========================================
// STORAGE
// ==========================================
export const storageService = {
  uploadPhoto: async (file: File) => {
    const ext = file.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage
      .from("pet-photos")
      .upload(fileName, file);
    if (error) throw error;
    const { data: urlData } = supabase.storage
      .from("pet-photos")
      .getPublicUrl(fileName);
    return urlData.publicUrl;
  },

  uploadDocument: async (file: File, petId: string) => {
    const ext = file.name.split(".").pop();
    const fileName = `${petId}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from("pet-documents")
      .upload(fileName, file);
    if (error) throw error;
    const { data: urlData } = supabase.storage
      .from("pet-documents")
      .getPublicUrl(fileName);
    return urlData.publicUrl;
  },

  uploadVisitPhoto: async (file: File, visitId: string) => {
    const ext = file.name.split(".").pop() || "jpg";
    const fileName = `visit-photos/${visitId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage
      .from("pet-photos")
      .upload(fileName, file);
    if (error) throw error;
    const { data: urlData } = supabase.storage
      .from("pet-photos")
      .getPublicUrl(fileName);
    return urlData.publicUrl;
  },
};

// ==========================================
// DASHBOARD
// ==========================================
export const dashboardService = {
  stats: async () => {
    const { data: pets, error } = await supabase.from("pets").select("id, status, medications, urgent_alert");
    if (error) throw error;

    const total = pets?.length || 0;
    const active = pets?.filter((p) => p.status === "estável" || p.status === "monitoramento").length || 0;
    const medAlerts = pets?.filter((p) => p.medications && p.medications.trim() !== "").length || 0;

    const { count } = await supabase
      .from("visits")
      .select("id", { count: "exact", head: true });

    return {
      total_pets: total,
      active_pets: active,
      medication_alerts: medAlerts,
      upcoming_visits: count || 0,
    };
  },
};

// ==========================================
// NOTIFICATIONS
// ==========================================
export const notificationsService = {
  createForPet: async (petId: string, tutorEmail: string, type: string, title: string, message: string) => {
    const { error } = await supabase
      .from("notifications")
      .insert({ pet_id: petId, tutor_email: tutorEmail, type, title, message } as any);
    if (error) throw error;
  },

  listForTutor: async () => {
    const { data, error } = await supabase
      .from("notifications")
      .select("*, pets(name, photo_url)" as any)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw error;
    return data || [];
  },

  markAsRead: async (id: string) => {
    const { error } = await supabase
      .from("notifications")
      .update({ read: true } as any)
      .eq("id", id);
    if (error) throw error;
  },

  markAllAsRead: async () => {
    const { error } = await supabase
      .from("notifications")
      .update({ read: true } as any)
      .eq("read", false);
    if (error) throw error;
  },
};

// ==========================================
// PAYMENTS (estrutura para Stripe, Mercado Pago, PIX)
// Commission % comes from petsitter's plan (Silver 15%, Gold 10%, Black 5%)
// ==========================================
export const paymentsService = {
  createForBooking: async (
    bookingId: string,
    amount: number,
    platformFeePercent: number = 15
  ) => {
    const platformFee = Math.round(amount * (platformFeePercent / 100) * 100) / 100;
    const petsitterAmount = Math.round((amount - platformFee) * 100) / 100;
    const { data, error } = await supabase
      .from("payments")
      .insert({
        booking_id: bookingId,
        amount,
        platform_fee: platformFee,
        petsitter_amount: petsitterAmount,
        status: "pending",
        payment_method: "pix",
      } as any)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  getByBooking: async (bookingId: string) => {
    const { data, error } = await supabase
      .from("payments")
      .select("*")
      .eq("booking_id", bookingId)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  updateStatus: async (id: string, status: "pending" | "paid" | "completed" | "failed" | "refunded") => {
    const s = status === "completed" ? "paid" : status;
    const { data, error } = await supabase
      .from("payments")
      .update({ status: s } as any)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};
