/**
 * aiVisitReportService – Gera relatório da visita com IA
 * Chama Edge Function que usa OpenAI
 * Never crashes: returns fallback message on failure
 */
import { supabase } from "@/integrations/supabase/client";

export const AI_REPORT_FALLBACK_MESSAGE =
  "Automatic report generation temporarily unavailable. Please write the report manually.";

export async function generateVisitReport(visitId: string): Promise<string> {
  try {
    const { data, error } = await supabase.functions.invoke("generate-visit-report", {
      body: { visit_id: visitId },
    });

    if (error) {
      throw new Error(error.message || "Erro ao gerar relatório");
    }

    if (data?.error) {
      throw new Error(typeof data.error === "string" ? data.error : data.error?.message || "Erro ao gerar relatório");
    }

    const summary = data?.summary;
    if (!summary || typeof summary !== "string") {
      throw new Error("Resposta inválida da IA");
    }

    return summary;
  } catch (err) {
    throw err;
  }
}
