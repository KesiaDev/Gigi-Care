import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const EVENT_LABELS: Record<string, string> = {
  checkin: "visita iniciada",
  checkout: "visita finalizada",
  photo: "foto",
  feeding: "alimentação",
  walk: "passeio",
  walk_start: "caminhada iniciada",
  walk_end: "caminhada finalizada",
  note: "observação",
};

async function generateTextFromAI(apiKey: string, prompt: string): Promise<string> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Você é uma pet sitter profissional. Gera relatórios de visitas para tutores. Escreva de forma calorosa, positiva e profissional.",
        },
        { role: "user", content: prompt },
      ],
      max_tokens: 500,
      temperature: 0.7,
    }),
  });

  const data = await res.json();
  if (data.error) {
    throw new Error(data.error?.message || "Erro ao gerar relatório");
  }
  return data.choices?.[0]?.message?.content?.trim() || "";
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const isLocal = supabaseUrl.includes("127.0.0.1") || supabaseUrl.includes("localhost");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader && !isLocal) {
      return new Response(
        JSON.stringify({ error: "Não autorizado" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { visit_id } = await req.json();
    if (!visit_id) {
      return new Response(
        JSON.stringify({ error: "visit_id é obrigatório" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const openaiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiKey) {
      return new Response(
        JSON.stringify({ error: "OPENAI_API_KEY não configurada" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const [
      { data: visit, error: visitErr },
      { data: events, error: eventsErr },
      { data: photos, error: photosErr },
      { data: tracks, error: tracksErr },
      { data: session, error: sessionErr },
    ] = await Promise.all([
      supabase.from("visits").select("*, pets(name, breed, species)").eq("id", visit_id).single(),
      supabase.from("visit_events").select("*").eq("visit_id", visit_id).order("created_at", { ascending: true }),
      supabase.from("visit_photos").select("*").eq("visit_id", visit_id).order("created_at", { ascending: true }),
      supabase.from("walk_tracks").select("*").eq("visit_id", visit_id).order("timestamp", { ascending: true }),
      supabase.from("visit_sessions").select("*").eq("visit_id", visit_id).order("start_time", { ascending: false }).limit(1).maybeSingle(),
    ]);

    if (visitErr || !visit) {
      return new Response(
        JSON.stringify({ error: "Visita não encontrada" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const pet = (visit as any).pets;
    const petName = pet?.name || "Pet";
    const petBreed = pet?.breed || "";
    const petSpecies = pet?.species || "";

    const eventLines: string[] = [];
    (events || []).forEach((e: any) => {
      const label = EVENT_LABELS[e.event_type] || e.event_type;
      const desc = e.description ? ` – ${e.description}` : "";
      eventLines.push(`${label}${desc}`);
    });

    let walkDistanceKm = "";
    const walkEvt = (events || []).find((e: any) => e.event_type === "walk" && e.description);
    if (walkEvt?.description) walkDistanceKm = walkEvt.description;
    else if (tracks && tracks.length >= 2) {
      let sum = 0;
      const R = 6371;
      const toRad = (d: number) => (d * Math.PI) / 180;
      for (let i = 1; i < tracks.length; i++) {
        const prev = tracks[i - 1];
        const curr = tracks[i];
        const dLat = toRad(Number(curr.latitude) - Number(prev.latitude));
        const dLon = toRad(Number(curr.longitude) - Number(prev.longitude));
        const a =
          Math.sin(dLat / 2) ** 2 +
          Math.cos(toRad(Number(prev.latitude))) * Math.cos(toRad(Number(curr.latitude))) * Math.sin(dLon / 2) ** 2;
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        sum += R * c;
      }
      walkDistanceKm = sum < 0.1 ? "< 100 m" : `${sum.toFixed(1)} km`;
    }

    let duration = "";
    if (session?.start_time && session?.end_time) {
      const start = new Date(session.start_time).getTime();
      const end = new Date(session.end_time).getTime();
      duration = `${Math.round((end - start) / 60000)} minutos`;
    }

    const startTime = session?.start_time
      ? new Date(session.start_time).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
      : "";
    const endTime = session?.end_time
      ? new Date(session.end_time).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
      : "";

    const visitData = {
      pet_name: petName,
      breed: petBreed || undefined,
      species: petSpecies || undefined,
      start_time: startTime || undefined,
      end_time: endTime || undefined,
      duration,
      walk_distance_km: walkDistanceKm || undefined,
      photos_count: photos?.length || 0,
      events: eventLines,
    };

    const prompt = `Você é uma pet sitter profissional.

Com base nos dados abaixo, escreva um relatório amigável e carinhoso para o tutor do pet.

Pet: ${visitData.pet_name}
${visitData.breed ? `Raça: ${visitData.breed}` : ""}
${visitData.duration ? `Duração da visita: ${visitData.duration}` : ""}
${visitData.walk_distance_km ? `Distância caminhada: ${visitData.walk_distance_km}` : ""}
${visitData.photos_count ? `Fotos enviadas: ${visitData.photos_count}` : ""}

Eventos da visita:
${visitData.events.length ? visitData.events.join("\n") : "Nenhum evento registrado."}

Escreva um resumo curto, positivo e profissional. Use o nome do pet. Não invente informações que não estejam nos dados.`;

    const summary = await generateTextFromAI(openaiKey, prompt);

    return new Response(
      JSON.stringify({ summary }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
