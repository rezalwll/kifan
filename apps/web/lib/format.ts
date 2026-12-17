const fa = new Intl.NumberFormat("fa-IR");

export function formatAmount(value: unknown) {
  const text = String(value ?? "0");
  if (/^-?\d+$/.test(text)) return fa.format(BigInt(text));
  return Number.isFinite(Number(text)) ? fa.format(Number(text)) : "—";
}
