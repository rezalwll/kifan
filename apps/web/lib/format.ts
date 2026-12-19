export const persianLocale = "fa-IR-u-ca-persian-nu-arabext";
export const iranTimeZone = "Asia/Tehran";

const fa = new Intl.NumberFormat(persianLocale);
const civilDate = new Intl.DateTimeFormat("en-US-u-ca-gregory-nu-latn", {
  year: "numeric", month: "numeric", day: "numeric", timeZone: iranTimeZone,
});
const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

export const accountTypeLabel = {
  WALLET: "کیف پول",
  CARD: "کارت بانکی",
  BANK_ACCOUNT: "حساب بانکی",
  CASH: "نقدی",
  INVESTMENT: "سرمایه‌گذاری",
  OTHER: "سایر",
} as const;

export const currencyLabel = { TOMAN: "تومان", RIAL: "ریال" } as const;
export const dueDateFormat = new Intl.DateTimeFormat(persianLocale, { dateStyle: "medium", timeZone: "UTC" });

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
  return whole + "٫" + toPersianDigits(fraction);
}

export function dayNumber(date: Date) {
  const parts = civilDate.formatToParts(date);
  const number = (type: "year" | "month" | "day") => Number(parts.find((part) => part.type === type)?.value);
  const midnight = new Date(0);
  midnight.setUTCFullYear(number("year"), number("month") - 1, number("day"));
  return midnight.getTime() / 86400000;
}

export function formatAmount(value: unknown) {
  const text = String(value ?? "0");
  if (/^-?\d+$/.test(text)) return fa.format(BigInt(text));
  const decimal = /^(-?)(\d+)\.(\d+)$/.exec(text);
  if (decimal) {
    const [, sign, whole, fraction] = decimal;
    const significant = fraction.replace(/0+$/, "");
    return (sign ? "−" : "") + fa.format(BigInt(whole)) +
      (significant ? "٫" + toPersianDigits(significant) : "");
  }
  return Number.isFinite(Number(text)) ? fa.format(Number(text)) : "—";
}

export function toPersianDigits(value: string) {
  return toAsciiDigits(value).replace(/\d/g, (digit) => persianDigits[Number(digit)]);
}

export function toAsciiDigits(value: string) {
  return value.replace(/[۰-۹٠-٩]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩".indexOf(digit) % 10));
}

export function normalizeSearch(value: string) {
  return toAsciiDigits(value.trim().toLowerCase()).replace(/ي/g, "ی").replace(/ك/g, "ک")
    .replace(/(\d)[٬,](?=\d)/g, "$1").replace(/٫/g, ".")
    .replace(/\u200c/g, "").replace(/\s+/g, " ");
}
