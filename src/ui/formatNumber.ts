/** pt-BR decimal comma, without a thousands separator, so it can be typed back. */
export function formatNumber(value: number): string {
  return value.toLocaleString('pt-BR', { useGrouping: false, maximumFractionDigits: 10 });
}
