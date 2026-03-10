/**
 * Certificate Service – Gera certificado de passeio do pet
 * Usa html2canvas para criar imagem e salva no Supabase Storage
 */
import html2canvas from "html2canvas";
import { supabase } from "@/integrations/supabase/client";
import { totalDistance } from "@/utils/haversine";

export interface CertificateData {
  petName: string;
  visitDate: string;
  walkDistance: string;
  walkDuration: string;
  petsitterName: string;
}

function createCertificateElement(data: CertificateData): HTMLDivElement {
  const div = document.createElement("div");
  div.style.cssText = `
    width: 800px;
    height: 560px;
    padding: 48px;
    background: linear-gradient(135deg, #fefce8 0%, #fef9c3 50%, #fef08a 100%);
    border: 3px solid #ca8a04;
    border-radius: 16px;
    font-family: 'Segoe UI', system-ui, sans-serif;
    color: #422006;
    box-sizing: border-box;
    position: absolute;
    left: -9999px;
    top: 0;
  `;

  div.innerHTML = `
    <div style="text-align: center; margin-bottom: 24px;">
      <span style="font-size: 32px; margin: 0 8px;">🐾</span>
      <span style="font-size: 32px; margin: 0 8px;">🐾</span>
      <span style="font-size: 32px; margin: 0 8px;">🐾</span>
    </div>
    <h1 style="font-size: 28px; font-weight: 700; text-align: center; margin: 0 0 32px; letter-spacing: 2px; text-transform: uppercase;">
      Certificado de Passeio
    </h1>
    <p style="font-size: 18px; text-align: center; line-height: 1.6; margin: 0 0 32px; max-width: 600px; margin-left: auto; margin-right: auto;">
      Este certificado confirma que o pet <strong>${escapeHtml(data.petName)}</strong> realizou um passeio incrível.
    </p>
    <div style="background: rgba(255,255,255,0.6); border-radius: 12px; padding: 24px; margin: 0 0 32px; border: 1px solid rgba(202,138,4,0.3);">
      <div style="display: flex; justify-content: center; gap: 48px; flex-wrap: wrap;">
        <div style="text-align: center;">
          <p style="font-size: 12px; margin: 0 0 4px; text-transform: uppercase; letter-spacing: 1px; opacity: 0.8;">Distância</p>
          <p style="font-size: 24px; font-weight: 700; margin: 0;">${escapeHtml(data.walkDistance)}</p>
        </div>
        <div style="text-align: center;">
          <p style="font-size: 12px; margin: 0 0 4px; text-transform: uppercase; letter-spacing: 1px; opacity: 0.8;">Duração</p>
          <p style="font-size: 24px; font-weight: 700; margin: 0;">${escapeHtml(data.walkDuration)}</p>
        </div>
        <div style="text-align: center;">
          <p style="font-size: 12px; margin: 0 0 4px; text-transform: uppercase; letter-spacing: 1px; opacity: 0.8;">Data</p>
          <p style="font-size: 20px; font-weight: 600; margin: 0;">${escapeHtml(data.visitDate)}</p>
        </div>
      </div>
    </div>
    <p style="font-size: 16px; text-align: center; margin: 0 0 24px;">
      Obrigado por confiar no cuidado do seu pet.
    </p>
    <p style="font-size: 14px; text-align: center; margin: 0 0 32px; font-style: italic;">
      Pet sitter: ${escapeHtml(data.petsitterName)}
    </p>
    <div style="text-align: center; padding-top: 16px; border-top: 2px solid rgba(202,138,4,0.4);">
      <p style="font-size: 14px; font-weight: 700; margin: 0; color: #854d0e;">GigiCare – Pet Sitter Platform</p>
    </div>
  `;

  return div;
}

function escapeHtml(text: string): string {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

async function captureCertificateAsBlob(data: CertificateData): Promise<Blob> {
  const el = createCertificateElement(data);
  document.body.appendChild(el);

  try {
    const canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      backgroundColor: null,
      logging: false,
    });
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Falha ao gerar imagem"));
        },
        "image/png",
        1
      );
    });
  } finally {
    document.body.removeChild(el);
  }
}

export async function generateWalkCertificate(visitId: string): Promise<any> {
  const { data: visit, error: visitErr } = await supabase
    .from("visits")
    .select("*, pets(id, name)")
    .eq("id", visitId)
    .single();

  if (visitErr || !visit) throw new Error("Visita não encontrada");

  const [
    { data: tracks },
    { data: session },
    { data: petsitter },
  ] = await Promise.all([
    supabase.from("walk_tracks").select("latitude, longitude").eq("visit_id", visitId).order("timestamp", { ascending: true }),
    supabase.from("visit_sessions").select("start_time, end_time").eq("visit_id", visitId).order("start_time", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("petsitters").select("name").eq("id", visit.petsitter_id).single(),
  ]);
  if (!tracks || tracks.length < 2) throw new Error("Caminhada não registrada");

  const pet = (visit as any).pets;
  const petName = pet?.name || "Pet";

  const dist = totalDistance(
    tracks.map((t: any) => ({ latitude: Number(t.latitude), longitude: Number(t.longitude) }))
  );
  const walkDistance = dist < 0.1 ? "< 100 m" : `${dist.toFixed(1)} km`;

  let walkDuration = "";
  if (session?.start_time && session?.end_time) {
    const mins = Math.round(
      (new Date(session.end_time).getTime() - new Date(session.start_time).getTime()) / 60000
    );
    walkDuration = `${mins} min`;
  } else {
    walkDuration = "—";
  }

  const visitDate = new Date(visit.date + "T12:00:00").toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const petsitterName = petsitter?.name || "Pet Sitter";

  const certificateData: CertificateData = {
    petName,
    visitDate,
    walkDistance,
    walkDuration,
    petsitterName,
  };

  const blob = await captureCertificateAsBlob(certificateData);
  const fileName = `certificates/${visitId}-${Date.now()}.png`;

  const { error: uploadErr } = await supabase.storage
    .from("pet-photos")
    .upload(fileName, blob, { contentType: "image/png", upsert: true });

  if (uploadErr) throw uploadErr;

  const { data: urlData } = supabase.storage.from("pet-photos").getPublicUrl(fileName);
  const certificateImageUrl = urlData.publicUrl;

  const shareToken = crypto.randomUUID().replace(/-/g, "").slice(0, 16);

  const { data: cert, error: insertErr } = await supabase
    .from("pet_walk_certificates")
    .upsert(
      {
        visit_id: visitId,
        petsitter_id: visit.petsitter_id,
        pet_name: petName,
        walk_distance: walkDistance,
        walk_duration: walkDuration,
        certificate_image_url: certificateImageUrl,
        share_token: shareToken,
      } as any,
      { onConflict: "visit_id" }
    )
    .select()
    .single();

  if (insertErr) throw insertErr;
  return cert;
}

export const certificateService = {
  getByVisit: async (visitId: string) => {
    const { data, error } = await supabase
      .from("pet_walk_certificates")
      .select("*")
      .eq("visit_id", visitId)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  getByShareToken: async (shareToken: string) => {
    const { data, error } = await supabase.rpc("get_certificate_by_share_token", {
      token: shareToken,
    });
    if (error) throw error;
    const rows = Array.isArray(data) ? data : data ? [data] : [];
    return rows[0] || null;
  },

  listByVisitIds: async (visitIds: string[]) => {
    if (visitIds.length === 0) return [];
    const { data, error } = await supabase
      .from("pet_walk_certificates")
      .select("*")
      .in("visit_id", visitIds);
    if (error) throw error;
    return data || [];
  },
};
