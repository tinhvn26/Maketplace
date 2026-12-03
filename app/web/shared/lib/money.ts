const vnd = new Intl.NumberFormat("vi-VN");

export function formatVnd(amount: number): string {
  return `${vnd.format(amount)}₫`;
}

/** Product cards: the lowest price, prefixed with "từ" when variants cost more. */
export function formatPriceFrom(min: number | null, max?: number | null): string {
  if (min === null) return "Liên hệ";
  return max != null && max > min ? `từ ${formatVnd(min)}` : formatVnd(min);
}
