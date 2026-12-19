const fa = new Intl.NumberFormat("fa-IR");
const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

export const currencyLabel = { TOMAN: "تومان", RIAL: "ریال" } as const;
export const dueDateFormat = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeZone: "UTC" });

// Persisted amounts use two decimal places. Keep totals exact even above 2^53.
export function minorUnits(value: string) {
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole + fraction.padEnd(2, "0"));
}

export function formatTotal(value: bigint) {
  const digits = value.toString().replace("-", "").padStart(3, "0");
  const fraction = digits.slice(-2).replace(/0+$/, "");
  const whole = (value < 0 ? "−" : "") + formatAmount(digits.slice(0, -2));
  if (!fraction) return whole;
  return whole + "٫" + fraction.replace(/\d/g, (digit) => persianDigits[Number(digit)]);
}

export function dayNumber(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}

export function formatAmount(value: unknown) {
  const text = String(value ?? "0");
  if (/^-?\d+$/.test(text)) return fa.format(BigInt(text));
  const decimal = /^(-?)(\d+)\.(\d+)$/.exec(text);
  if (decimal) {
    const [, sign, whole, fraction] = decimal;
    const significant = fraction.replace(/0+$/, "");
    return (sign ? "−" : "") + fa.format(BigInt(whole)) +
      (significant ? "٫" + significant.replace(/\d/g, (digit) => persianDigits[Number(digit)]) : "");
  }
  return Number.isFinite(Number(text)) ? fa.format(Number(text)) : "—";
}

export function normalizeSearch(value: string) {
  return value.trim().toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک")
    .replace(/[۰-۹٠-٩]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩".indexOf(digit) % 10))
    .replace(/(\d)[٬,](?=\d)/g, "$1").replace(/٫/g, ".")
    .replace(/\u200c/g, "").replace(/\s+/g, " ");
}
