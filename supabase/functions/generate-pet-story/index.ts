/**
 * Gera história do pet com IA – texto criativo e envolvente
 * Inclui distância (km ou m), duração, fotos – algo "bem bolado" para o tutor
 */
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function totalDistanceKm(tracks: Array<{ latitude: number; longitude: number }>): number {
  if (tracks.length < 2) return 0;
  let sum = 0;
  for (let i = 1; i < tracks.length; i++) {
    const prev = tracks[i - 1];
    const curr = tracks[i];
    sum += haversine(
      Number(prev.latitude),
      Number(prev.longitude),
      Number(curr.latitude),
      Number(curr.longitude)
    );
  }
  return sum;
}

function formatDistance(km: number): string {
  if (km < 0.001) return "menos de 10 metros";
  if (km < 0.1) return `${Math.round(km * 1000)} metros`;
  if (km < 1) return `${(km * 1000).toFixed(0)} metros`;
  return `${km.toFixed(1)} km`;
}

async function generateStoryWithAI(apiKey: string, prompt: string): Promise<string> {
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
            "Você é uma pet sitter carinhosa que cria histórias visuais e envolventes para tutores. " +
            "Escreva como uma legenda de story de Instagram: curta, calorosa, positiva e com personalidade. " +
            "Destaque os momentos especiais: distância caminhada juntos, tempo de convivência, fotos. " +
            "Use emojis com moderação (2-4 no texto). Escreva em português. Máximo 3 frases.",
        },
        { role: "user", content: prompt },
      ],
      max_tokens: 300,
      temperature: 0.8,
    }),
  });

  const data = await res.json();
  if (data.error) {
    throw new Error(data.error?.message || "Erro ao gerar história");
  }
  return data.choices?.[0]?.message?.content?.trim() || "";
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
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

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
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
      { data: events },
      { data: photos },
      { data: tracks },
      { data: session },
      { data: report },
    ] = await Promise.all([
      supabase.from("visits").select("*, pets(id, name, photo_url, breed, species)").eq("id", visit_id).single(),
      supabase.from("visit_events").select("*").eq("visit_id", visit_id).order("created_at", { ascending: true }),
      supabase.from("visit_photos").select("id, photo_url").eq("visit_id", visit_id).order("created_at", { ascending: true }),
      supabase.from("walk_tracks").select("latitude, longitude").eq("visit_id", visit_id).order("timestamp", { ascending: true }),
      supabase.from("visit_sessions").select("start_time, end_time").eq("visit_id", visit_id).order("start_time", { ascending: false }).limit(1).maybeSingle(),
      supabase.from("visit_reports").select("notes").eq("visit_id", visit_id).maybeSingle(),
    ]);

    if (visitErr || !visit) {
      return new Response(
        JSON.stringify({ error: "Visita não encontrada" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const pet = (visit as any).pets;
    const petName = pet?.name || "Pet";

    // Duração
    let durationMin = 0;
    if (session?.start_time && session?.end_time) {
      const start = new Date(session.start_time).getTime();
      const end = new Date(session.end_time).getTime();
      durationMin = Math.round((end - start) / 60000);
    }

    // Distância da caminhada
    let walkDistanceKm = 0;
    const walkEvt = (events || []).find((e: any) => e.event_type === "walk" && e.description);
    if (walkEvt?.description) {
      const match = walkEvt.description.match(/(\d+(?:\.\d+)?)\s*(km|m|metros?)/i);
      if (match) {
        const val = parseFloat(match[1]);
        walkDistanceKm = match[2].toLowerCase().includes("m") && !match[2].toLowerCase().includes("km")
          ? val / 1000
          : val;
      }
    }
    if (walkDistanceKm === 0 && tracks && tracks.length >= 2) {
      walkDistanceKm = totalDistanceKm(
        tracks.map((t: any) => ({ latitude: Number(t.latitude), longitude: Number(t.longitude) }))
      );
    }
    const distanceStr = formatDistance(walkDistanceKm);

    const photosCount = photos?.length || 0;
    const hasWalk = walkDistanceKm > 0 || (events || []).some((e: any) => e.event_type === "walk" || e.event_type === "walk_start");
    const feedingCount = (events || []).filter((e: any) => e.event_type === "feeding").length;

    const prompt = `Cria uma história breve e envolvente para o tutor do ${petName}.

Dados da visita:
- Duração: ${durationMin} minutos juntos
${walkDistanceKm > 0 ? `- Caminhada: ${distanceStr} percorridos juntos` : ""}
${photosCount > 0 ? `- ${photosCount} foto(s) registrada(s)` : ""}
${feedingCount > 0 ? `- Momento de alimentação incluído` : ""}
${report?.notes ? `- Observação da petsitter: ${report.notes.substring(0, 150)}` : ""}

Escreva 2 a 3 frases em tom carinhoso e positivo, destacando os momentos especiais da visita. 
Inclua a distância caminhada se houver. Seja criativa mas genuína.`;

    const summary = await generateStoryWithAI(openaiKey, prompt);

    return new Response(
      JSON.stringify({ summary }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("generate-pet-story error:", error);
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
