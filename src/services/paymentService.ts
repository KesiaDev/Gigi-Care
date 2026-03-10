/**
 * paymentService – Flexible payment system
 * Supports: direct (to pet sitter) | platform (GigiCare escrow)
 * Providers: Stripe, Mercado Pago, PIX
 */
import { supabase } from "@/integrations/supabase/client";
import { paymentsService } from "./supabaseService";

export type PaymentMethod = "stripe" | "mercadopago" | "pix";
export type PaymentType = "direct" | "platform";
export type PaymentStatus = "pending" | "paid" | "refunded" | "failed";

export interface CreatePaymentParams {
  bookingId: string;
  amount: number;
  tutorId: string;
  petsitterId: string;
  paymentType: PaymentType;
  paymentMethod?: PaymentMethod;
  currency?: string;
}

export interface PaymentIntentResult {
  paymentId: string;
  status: "pending";
  checkoutUrl?: string;
  pixQrCode?: string;
  pixCopyPaste?: string;
}

/**
 * Create payment record (always when booking is created)
 * For direct: status stays pending, handled outside platform
 * For platform: create payment intent with provider
 */
export async function createPayment(params: CreatePaymentParams): Promise<{ id: string }> {
  const { data, error } = await supabase
    .from("payments")
    .insert({
      booking_id: params.bookingId,
      tutor_id: params.tutorId,
      petsitter_id: params.petsitterId,
      amount: params.amount,
      currency: params.currency || "BRL",
      payment_type: params.paymentType,
      payment_method: params.paymentMethod || (params.paymentType === "platform" ? "pix" : null),
      status: "pending",
    } as any)
    .select("id")
    .single();
  if (error) throw error;
  return { id: data.id };
}

/**
 * Create payment intent for platform payment (Stripe/MercadoPago/PIX)
 */
export async function createPaymentIntent(
  paymentId: string,
  amount: number,
  tutorEmail: string,
  metadata?: Record<string, string>
): Promise<PaymentIntentResult> {
  const provider = import.meta.env.VITE_PAYMENT_PROVIDER || "pix";

  if (provider === "stripe") {
    const { data, error } = await supabase.functions.invoke("create-stripe-checkout", {
      body: { payment_id: paymentId, amount, tutor_email: tutorEmail, metadata },
    });
    if (error) throw new Error(error.message || "Stripe checkout failed");
    if (data?.url) return { paymentId, status: "pending", checkoutUrl: data.url };
  }

  if (provider === "mercadopago") {
    const { data, error } = await supabase.functions.invoke("create-mercadopago-preference", {
      body: { payment_id: paymentId, amount, tutor_email: tutorEmail, metadata },
    });
    if (error) throw new Error(error.message || "Mercado Pago failed");
    if (data?.init_point) return { paymentId, status: "pending", checkoutUrl: data.init_point };
  }

  const { data, error } = await supabase.functions.invoke("create-pix-payment", {
    body: { payment_id: paymentId, amount, tutor_email: tutorEmail, metadata },
  });
  if (!error && data?.pixQrCode && data?.pixCopyPaste) {
    return { paymentId, status: "pending", pixQrCode: data.pixQrCode, pixCopyPaste: data.pixCopyPaste };
  }
  throw new Error(error?.message || "Pagamento não disponível. Configure a integração.");
}

/**
 * Confirm payment (mark as paid) – called from webhook or after successful redirect
 */
export async function confirmPayment(paymentId: string): Promise<void> {
  await paymentsService.updateStatus(paymentId, "paid");
  await supabase
    .from("payments")
    .update({ paid_at: new Date().toISOString() } as any)
    .eq("id", paymentId);

  const { data: payment } = await supabase
    .from("payments")
    .select("booking_id")
    .eq("id", paymentId)
    .single();
  if (payment?.booking_id) {
    await supabase
      .from("bookings")
      .update({ payment_status: "paid", updated_at: new Date().toISOString() } as any)
      .eq("id", payment.booking_id);
  }
}

/**
 * Create payout – usually triggered by DB when booking completed
 * Manual creation for edge cases
 */
export async function createPayout(
  petsitterId: string,
  bookingId: string,
  amount: number
): Promise<{ id: string }> {
  const { data, error } = await supabase
    .from("payouts")
    .insert({
      petsitter_id: petsitterId,
      booking_id: bookingId,
      amount,
      status: "pending",
    } as any)
    .select("id")
    .single();
  if (error) throw error;
  return { id: data.id };
}

export async function getPaymentsByTutor(tutorId: string) {
  const { data, error } = await supabase
    .from("payments")
    .select("*, bookings(date, time, pets(name))")
    .eq("tutor_id", tutorId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function getPayoutsByPetsitter(petsitterId: string) {
  const { data, error } = await supabase
    .from("payouts")
    .select("*, bookings(date, pets(name))")
    .eq("petsitter_id", petsitterId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}
