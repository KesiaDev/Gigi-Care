/**
 * Payment Webhook – Stripe / Mercado Pago / PIX
 * Receives webhook events, updates payment status, confirms booking
 *
 * Deploy: npx supabase functions deploy payment-webhook
 * Configure webhook URL in Stripe/MP dashboard to point to this function
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: { "Access-Control-Allow-Origin": "*" } });
  }

  try {
    const payload = await req.json();
    const provider = req.headers.get("x-payment-provider") || "stripe";

    let paymentId: string | null = null;
    let status: "completed" | "failed" | "refunded" = "completed";

    if (provider === "stripe") {
      const event = payload;
      if (event.type === "payment_intent.succeeded") {
        paymentId = event.data?.object?.metadata?.payment_id;
        status = "completed";
      } else if (event.type === "payment_intent.payment_failed") {
        paymentId = event.data?.object?.metadata?.payment_id;
        status = "failed";
      }
    } else if (provider === "mercadopago") {
      const type = payload.type || payload.action;
      if (type === "payment" && payload.data?.id) {
        paymentId = payload.data.metadata?.payment_id;
        status = payload.data.status === "approved" ? "completed" : "failed";
      }
    } else if (provider === "pix") {
      paymentId = payload.payment_id;
      status = payload.status === "paid" ? "completed" : "failed";
    }

    if (!paymentId) {
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const paymentStatus = status === "completed" ? "paid" : status;
    const { error: updateErr } = await supabase
      .from("payments")
      .update({
        status: paymentStatus,
        paid_at: paymentStatus === "paid" ? new Date().toISOString() : null,
      } as any)
      .eq("id", paymentId);

    if (updateErr) throw updateErr;

    if (paymentStatus === "paid") {
      const { data: payment } = await supabase
        .from("payments")
        .select("booking_id")
        .eq("id", paymentId)
        .single();

      if (payment?.booking_id) {
        await supabase
          .from("bookings")
          .update({
            payment_status: "paid",
            status: "confirmed",
            updated_at: new Date().toISOString(),
          } as any)
          .eq("id", payment.booking_id);
      }
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Payment webhook error:", err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
