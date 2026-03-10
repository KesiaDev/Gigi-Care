/**
 * Pet Story Service – Gera e gerencia histórias visuais da visita
 * Usa IA para criar resumo criativo (km/m, duração, momentos)
 */
import { supabase } from "@/integrations/supabase/client";
import { totalDistance } from "@/utils/haversine";

const EVENT_LABELS: Record<string, string> = {
  checkin: "Visita iniciada",
  checkout: "Visita finalizada",
  photo: "Foto",
  feeding: "Alimentação",
  walk: "Passeio",
  walk_start: "Caminhada iniciada",
  walk_end: "Caminhada finalizada",
  note: "Observação",
};

export interface PetStoryData {
  pet_name: string;
  pet_photo_url?: string;
  visit_date: string;
  duration?: string;
  walk_distance?: string;
  photos: Array<{ id: string; photo_url: string; created_at?: string }>;
  events: Array<{ type: string; label: string; description?: string; created_at?: string }>;
  walk_tracks: Array<{ latitude: number; longitude: number }>;
  ai_summary?: string;
}

export async function generatePetStoryFromVisit(visitId: string): Promise<any> {
  const [
    { data: visit, error: visitErr },
    { data: photos },
    { data: events },
    { data: tracks },
    { data: report },
    { data: session },
  ] = await Promise.all([
    supabase.from("visits").select("*, pets(id, name, photo_url)").eq("id", visitId).single(),
    supabase.from("visit_photos").select("id, photo_url, created_at").eq("visit_id", visitId).order("created_at", { ascending: true }),
    supabase.from("visit_events").select("*").eq("visit_id", visitId).order("created_at", { ascending: true }),
    supabase.from("walk_tracks").select("latitude, longitude").eq("visit_id", visitId).order("timestamp", { ascending: true }),
    supabase.from("visit_reports").select("notes, ai_generated").eq("visit_id", visitId).maybeSingle(),
    supabase.from("visit_sessions").select("start_time, end_time").eq("visit_id", visitId).order("start_time", { ascending: false }).limit(1).maybeSingle(),
  ]);

  if (visitErr || !visit) {
    throw new Error("Visita não encontrada");
  }

  const pet = (visit as any).pets;
  const petName = pet?.name || "Pet";
  const petPhotoUrl = pet?.photo_url;

  let duration = "";
  if (session?.start_time && session?.end_time) {
    const start = new Date(session.start_time).getTime();
    const end = new Date(session.end_time).getTime();
    duration = `${Math.round((end - start) / 60000)} min`;
  }

  let walkDistance = "";
  const walkEvt = (events || []).find((e: any) => e.event_type === "walk" && e.description);
  if (walkEvt?.description) {
    walkDistance = walkEvt.description;
  } else if (tracks && tracks.length >= 2) {
    const dist = totalDistance(
      tracks.map((t: any) => ({ latitude: Number(t.latitude), longitude: Number(t.longitude) }))
    );
    if (dist < 0.001) walkDistance = "< 10 m";
    else if (dist < 0.1) walkDistance = `${Math.round(dist * 1000)} m`;
    else walkDistance = `${dist.toFixed(1)} km`;
  }

  // Resumo com IA (criativo, km/m, duração) – fallback para report.notes
  let aiSummary = report?.notes;
  try {
    const { data, error } = await supabase.functions.invoke("generate-pet-story", {
      body: { visit_id: visitId },
    });
    if (!error && data?.summary) {
      aiSummary = data.summary;
    }
  } catch {
    // Mantém report?.notes se IA falhar
  }

  const storyData: PetStoryData = {
    pet_name: petName,
    pet_photo_url: petPhotoUrl,
    visit_date: visit.date,
    duration: duration || undefined,
    walk_distance: walkDistance || undefined,
    photos: (photos || []).map((p: any) => ({ id: p.id, photo_url: p.photo_url, created_at: p.created_at })),
    events: (events || []).map((e: any) => ({
      type: e.event_type,
      label: EVENT_LABELS[e.event_type] || e.event_type,
      description: e.description,
      created_at: e.created_at,
    })),
    walk_tracks: (tracks || []).map((t: any) => ({
      latitude: Number(t.latitude),
      longitude: Number(t.longitude),
    })),
    ai_summary: aiSummary,
  };

  const shareToken = crypto.randomUUID().replace(/-/g, "").slice(0, 16);

  const { data: story, error } = await supabase
    .from("pet_stories")
    .upsert(
      {
        visit_id: visitId,
        petsitter_id: visit.petsitter_id,
        story_data: storyData,
        share_token: shareToken,
      } as any,
      { onConflict: "visit_id" }
    )
    .select()
    .single();

  if (error) throw error;
  return story;
}

export const petStoryService = {
  getByVisit: async (visitId: string) => {
    const { data, error } = await supabase
      .from("pet_stories")
      .select("*")
      .eq("visit_id", visitId)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  getByShareToken: async (shareToken: string) => {
    const { data, error } = await supabase.rpc("get_pet_story_by_share_token", {
      token: shareToken,
    });
    if (error) throw error;
    const rows = Array.isArray(data) ? data : data ? [data] : [];
    return rows[0] || null;
  },

  listByPetIds: async (petIds: string[]) => {
    if (petIds.length === 0) return [];
    const { data: visits } = await supabase
      .from("visits")
      .select("id")
      .in("pet_id", petIds);
    const visitIds = (visits || []).map((v: any) => v.id);
    if (visitIds.length === 0) return [];
    const { data, error } = await supabase
      .from("pet_stories")
      .select("*, visits!inner(pet_id, date, pets(id, name, photo_url))")
      .in("visit_id", visitIds)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
  },
};
