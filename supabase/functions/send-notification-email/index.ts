import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) {
      console.warn("RESEND_API_KEY not configured – email notifications disabled");
      return new Response(
        JSON.stringify({ error: "RESEND_API_KEY not configured", skipped: true }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { to, petName, type, title, message, brandName = "Pet Sitter" } = await req.json();

    if (!to || !petName || !type) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: to, petName, type" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const emailSubject = title || `Atualização sobre ${petName}`;
    
    const statusEmoji: Record<string, string> = {
      a_caminho: "🚗",
      chegou: "✅",
      visit: "📋",
      vaccine: "💉",
      chat: "💬",
      loyalty: "🎁",
    };

    const htmlContent = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f8f9fa;font-family:'Segoe UI',Arial,sans-serif;">
  <div style="max-width:480px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08);">
    <div style="background:#7c9a72;padding:24px 32px;text-align:center;">
      <h1 style="color:#fff;margin:0;font-size:20px;">🐾 ${brandName}</h1>
    </div>
    <div style="padding:32px;">
      <p style="font-size:24px;text-align:center;margin:0 0 16px;">${statusEmoji[type] || "🔔"}</p>
      <h2 style="color:#2d3748;font-size:18px;margin:0 0 12px;text-align:center;">${emailSubject}</h2>
      <p style="color:#4a5568;font-size:15px;line-height:1.6;text-align:center;margin:0 0 24px;">${message}</p>
      <div style="background:#f0f4ef;border-radius:12px;padding:16px;text-align:center;">
        <p style="color:#718096;font-size:13px;margin:0 0 8px;">Pet: <strong style="color:#2d3748;">${petName}</strong></p>
        <p style="color:#718096;font-size:12px;margin:0;">Acesse a plataforma para mais detalhes</p>
      </div>
    </div>
    <div style="padding:16px 32px;background:#f8f9fa;text-align:center;">
      <p style="color:#a0aec0;font-size:11px;margin:0;">${brandName} • Cuidado profissional para seu pet</p>
    </div>
  </div>
</body>
</html>`;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: `${brandName} <onboarding@resend.dev>`,
        to: [to],
        subject: emailSubject,
        html: htmlContent,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Resend error:", data);
      return new Response(JSON.stringify({ error: data }), {
        status: res.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true, id: data.id }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
