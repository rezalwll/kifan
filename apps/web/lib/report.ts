import type { Transaction } from "./api";
import { dayNumber, minorUnits } from "./format";

export type FlowType = "INCOME" | "EXPENSE";
const date = new Intl.DateTimeFormat("fa-IR", { month: "short", day: "numeric", timeZone: "UTC" });
const label = (day: number) => date.format(new Date(day * 86400000));

export function buildReport(entries: Transaction[], period: number, today: number) {
  const earliest = entries.reduce((first, entry) =>
    Math.min(first, dayNumber(new Date(entry.date))), today);
  const duration = period || Math.max(7, today - earliest + 1);
  const start = today - duration + 1;
  const step = Math.ceil(duration / 10);
  const buckets = Array.from({ length: Math.ceil(duration / step) }, (_, index) => {
    const from = start + step * index;
    const until = Math.min(today, from + step - 1);
    return {
      label: label(from),
      range: from === until ? label(from) : label(from) + " تا " + label(until),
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
    if (day > today || entry.type === "TRANSFER") continue;
    if (day < start) {
      if (period && day >= start - period) {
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
  return { buckets, totals, previous: hasPrevious ? previous : null, rows, start };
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
