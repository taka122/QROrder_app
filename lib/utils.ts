export const formatCurrency = (value: number) =>
  new Intl.NumberFormat("ja-JP", {
    style: "currency",
    currency: "JPY",
    minimumFractionDigits: 0,
  }).format(value);

export const parseTableIdFromQr = (raw: string): string | null => {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const match = trimmed.match(/table[:=\-\s]*(\w+)/i);
  if (match?.[1]) {
    return match[1];
  }

  return trimmed;
};
