import { useState } from "react";
import Image from "next/image";
import type { Activity } from "../lib/api";
import { formatAmount } from "../lib/format";
import styles from "./dashboard.module.css";

const dayFormat = new Intl.DateTimeFormat("fa-IR", { day: "numeric", month: "short" });
const weekday = new Intl.DateTimeFormat("fa-IR", { weekday: "short" });

// Compare local calendar dates, including days with a daylight-saving transition.
function dayNumber(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}

function series({ flow, asOf }: Activity, period: number) {
  const end = new Date(asOf);
  const first = dayNumber(end) - period + 1;
  const step = period === 7 ? 1 : 5;
  const buckets = Array.from({ length: period / step }, (_, i) => {
    const date = new Date(end);
    date.setDate(end.getDate() - period + 1 + step * i);
    const last = new Date(date);
    last.setDate(date.getDate() + step - 1);
    const range = step === 1 ? dayFormat.format(date) :
      dayFormat.format(date) + " تا " + dayFormat.format(last);
    return {
      range,
      label: step === 1 ? weekday.format(date) : dayFormat.format(date),
      INCOME: BigInt(0),
      EXPENSE: BigInt(0),
    };
  });

  for (const entry of flow) {
    const offset = dayNumber(new Date(entry.date)) - first;
    const bucket = buckets[Math.floor(offset / step)];
    if (!bucket) continue;
    const [whole, fraction = ""] = entry.amount.split(".");
    bucket[entry.type] += BigInt(whole + fraction.padEnd(2, "0"));
  }
  return buckets;
}

function formatTotal(value: bigint) {
  const digits = value.toString().padStart(3, "0");
  const fraction = digits.slice(-2).replace(/0+$/, "");
  const whole = formatAmount(digits.slice(0, -2));
  if (!fraction) return whole;
  return whole + "٫" + fraction.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
}

export function CashflowChart({ activity, currency, hidden }: {
  activity: Activity;
  currency: string;
  hidden: boolean;
}) {
  const [period, setPeriod] = useState(7);
  const [selected, setSelected] = useState<number | null>(null);
  const buckets = series(activity, period);
  const max = Math.max(...buckets.flatMap((b) => [Number(b.INCOME), Number(b.EXPENSE)]));
  const active = selected === null ? null : buckets[selected];

  return (
    <section className={styles.chart} aria-label="گردش مالی">
      <div className={styles.heading}>
        <h2>گردش مالی</h2>
        <div className={styles.period}>
          {[7, 30].map((days) => (
            <button type="button" key={days} aria-pressed={period === days}
              onClick={() => { setPeriod(days); setSelected(null); }}>
              {formatAmount(days)} روزه
            </button>
          ))}
        </div>
      </div>
      <div className={styles.legend} aria-live="polite">
        {(["INCOME", "EXPENSE"] as const).map((type) => {
          const value = active ? active[type] : buckets.reduce((sum, b) => sum + b[type], BigInt(0));
          return (
            <span key={type}>
              <i data-kind={type} />{type === "INCOME" ? "درآمد" : "هزینه"}
              {max > 0 && !hidden && <b>{formatTotal(value)} {currency}</b>}
            </span>
          );
        })}
        {active && <span>{active.range}</span>}
      </div>
      <div className={styles.plot} dir="ltr">
        {max === 0 || hidden ? (
          <div className={styles.noFlow} dir="rtl">
            <Image src="/landing/chart.webp" alt="" width={50} height={50} unoptimized />
            {hidden ? "مبالغ پنهان شده‌اند" : "در این بازه تراکنش درآمد یا هزینه‌ای ثبت نشده."}
          </div>
        ) : null}
        {buckets.map((bucket, index) => (
          <div key={bucket.range} className={styles.column}>
            {max > 0 && !hidden && (
              <button type="button" aria-pressed={selected === index}
                aria-label={bucket.range + "، درآمد " + formatTotal(bucket.INCOME) + "، هزینه " + formatTotal(bucket.EXPENSE) + " " + currency}
                onClick={() => setSelected(selected === index ? null : index)}>
                {(["INCOME", "EXPENSE"] as const).map((type) => (
                  <i key={type} data-kind={type} style={{
                    height: Number(bucket[type]) / max * 100 + "%",
                    minHeight: bucket[type] > 0 ? 3 : 0,
                  }} />
                ))}
              </button>
            )}
            <span dir="rtl">{bucket.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
