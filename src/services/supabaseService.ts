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
    const { error } = await supabase
      .from("pets")
      .delete()
      .eq("id", id);
    if (error) throw error;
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
