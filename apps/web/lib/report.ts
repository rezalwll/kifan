import type { Transaction } from "./api";
import { dayNumber, minorUnits, persianLocale } from "./format";

export type FlowType = "INCOME" | "EXPENSE";
const date = new Intl.DateTimeFormat(persianLocale, { month: "short", day: "numeric", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat(persianLocale, { dateStyle: "medium", timeZone: "UTC" });
const monthDay = new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", { day: "numeric", timeZone: "UTC" });
const label = (day: number) => date.format(day * 86400000);
const monthStart = (day: number) => day - Number(monthDay.format(day * 86400000)) + 1;

export type Period = 7 | 30 | 90 | 0 | "month";

export function reportWindow(entries: Transaction[], period: Period, today: number, cursor: number) {
  if (period === "month") {
    const start = monthStart(Math.min(cursor, today));
    // Day 32 always falls in the next Persian month, including leap years.
    const next = monthStart(start + 31);
    const previousStart = monthStart(start - 1);
    const end = Math.min(next - 1, today);
    const previousEnd = next <= today + 1 ? start - 1 : Math.min(start - 1, previousStart + end - start);
    return { start, end, next, previousStart, previousEnd };
  }
  const start = period ? today - period + 1 : entries.reduce((first, entry) =>
    entry.type === "TRANSFER" ? first : Math.min(first, dayNumber(new Date(entry.date))), today - 6);
  return { start, end: today, next: today + 1, previousStart: start - period, previousEnd: start - 1 };
}

export function buildReport(entries: Transaction[], period: Period, today: number, cursor = today) {
  const window = reportWindow(entries, period, today, cursor);
  const { start, end, previousStart, previousEnd } = window;
  const duration = end - start + 1;
  const step = Math.ceil(duration / 10);
  const rangeLabel = duration > 365 ? (day: number) => fullDate.format(day * 86400000) : label;
  const buckets = Array.from({ length: Math.ceil(duration / step) }, (_, index) => {
    const from = start + step * index;
    const until = Math.min(end, from + step - 1);
    return {
      label: label(from),
      range: from === until ? rangeLabel(from) : rangeLabel(from) + " تا " + rangeLabel(until),
      INCOME: BigInt(0),
      EXPENSE: BigInt(0),
      rows: [] as Transaction[],
    };
  });

  const totals = { INCOME: BigInt(0), EXPENSE: BigInt(0) };
  const previous = { INCOME: BigInt(0), EXPENSE: BigInt(0) };
  let hasPrevious = false;
  const rows: Transaction[] = [];
  for (const entry of entries) {
    const day = dayNumber(new Date(entry.date));
    if (day > end || entry.type === "TRANSFER") continue;
    if (day < start) {
      if (day >= previousStart && day <= previousEnd) {
        previous[entry.type] += minorUnits(entry.amount);
        hasPrevious = true;
      }
      continue;
    }
    const bucket = buckets[Math.floor((day - start) / step)];
    const amount = minorUnits(entry.amount);
    bucket[entry.type] += amount;
    totals[entry.type] += amount;
    bucket.rows.push(entry);
    rows.push(entry);
  }
  return { buckets, totals, previous: hasPrevious ? previous : null, rows, ...window };
}

export type Report = ReturnType<typeof buildReport>;

export function byCategory(rows: Transaction[], type: FlowType) {
  const groups = new Map<string, { id: string; name: string; amount: bigint; rows: Transaction[] }>();
  for (const entry of rows) {
    if (entry.type !== type) continue;
    const id = entry.category?.id ?? "uncategorized";
    let group = groups.get(id);
    if (!group) {
      group = { id, name: entry.category?.name ?? "بدون دسته‌بندی", amount: BigInt(0), rows: [] };
      groups.set(id, group);
    }
    group.amount += minorUnits(entry.amount);
    group.rows.push(entry);
  }
  return Array.from(groups.values()).sort((a, b) => Number(b.amount - a.amount));
}
