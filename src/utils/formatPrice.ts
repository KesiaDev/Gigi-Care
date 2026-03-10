/**
 * formatPrice – Format prices in BRL
 */
export function formatPriceBRL(price: number | null | undefined, suffix?: string): string {
  if (price == null || price === 0) return "Grátis";
  const formatted = `R$${price.toFixed(2).replace(".", ",")}`;
  return suffix ? `${formatted}/${suffix}` : formatted;
}

/** Plan subscription: R$5,90/mês */
export function formatPlanPriceBRL(price: number | null | undefined): string {
  return formatPriceBRL(price, "mês");
}
