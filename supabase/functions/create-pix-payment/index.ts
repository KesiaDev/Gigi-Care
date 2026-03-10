/**
 * create-pix-payment – Gera QR Code e PIX copia e cola para pagamento
 * Requer integração com provedor PIX (ex: Asaas, Mercado Pago, PagSeguro)
 */
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { payment_id, amount, tutor_email, metadata } = await req.json();
    if (!payment_id || amount == null) {
      return new Response(
        JSON.stringify({ error: "payment_id e amount são obrigatórios" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // TODO: Integrar com provedor PIX real (Asaas, Mercado Pago, PagSeguro, etc.)
    return new Response(
      JSON.stringify({
        error: "Pagamento PIX em configuração. Entre em contato para habilitar.",
      }),
      { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    return new Response(
      JSON.stringify({ error: e.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
