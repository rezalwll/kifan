import { toAsciiDigits } from "./format";

const dayMs = 86_400_000;
const partsFormatter = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
  year: "numeric",
  month: "numeric",
  day: "numeric",
  timeZone: "UTC",
});

export type PersianDate = { year: number; month: number; day: number };

export function persianDateParts(date: Date): PersianDate {
  const values = { year: 0, month: 0, day: 0 };
  for (const part of partsFormatter.formatToParts(date)) {
    if (part.type === "year" || part.type === "month" || part.type === "day") values[part.type] = Number(part.value);
  }
  return values;
}

function dateKey({ year, month, day }: PersianDate) {
  return year * 10_000 + month * 100 + day;
}

export function toGregorianDate(date: PersianDate): Date | null {
  const { year, month, day } = date;
  if (year < 1 || year > 9378 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const target = dateKey(date);
  // A Persian year begins in the Gregorian year with an offset of 621.
  // Search across both Gregorian years and reject days that do not exist.
  let low = Date.UTC(year + 621, 0, 1) / dayMs;
  let high = Date.UTC(year + 623, 0, 1) / dayMs - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const candidate = new Date(mid * dayMs);
    const key = dateKey(persianDateParts(candidate));
    if (key === target) return candidate.getUTCFullYear() <= 9999 ? candidate : null;
    if (key < target) low = mid + 1;
    else high = mid - 1;
  }
  return null;
}

export function parsePersianDate(value: string) {
  const parts = /^(\d{1,4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(toAsciiDigits(value).trim());
  if (!parts) return null;
  const [, year, month, day] = parts.map(Number);
  return toGregorianDate({ year, month, day });
}

export function persianDateToIso(value: string) {
  return parsePersianDate(value)?.toISOString().slice(0, 10);
}

export function persianDateInputValue(date: Date) {
  const { year, month, day } = persianDateParts(date);
  return year + "/" + String(month).padStart(2, "0") + "/" + String(day).padStart(2, "0");
}

export function addCalendarDays(date: Date, count: number) {
  return new Date(date.getTime() + count * dayMs);
}
