"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, CalendarDays, ChartColumn, ChartSpline, ChevronLeft, ChevronRight, Plus, Wallet, X } from "lucide-react";
import type { Account, Transaction } from "../lib/api";
import { currencyLabel, dayNumber, formatAmount, formatTotal, persianLocale } from "../lib/format";
import { buildReport, byCategory, type FlowType, type Period, type Report } from "../lib/report";
import { useAuth } from "./auth-provider";
import { TransactionList } from "./transaction-list";
import styles from "./reports.module.css";

const periods: Period[] = [7, 30, 90, "month", 0];
const month = new Intl.DateTimeFormat(persianLocale, { month: "long", year: "numeric", timeZone: "UTC" });
const span = (start: number, end: number) => date.format(start * 86400000) + " تا " + date.format(end * 86400000);
const palette = ["#009b77", "#f6ad4f", "#8674df", "#ee7867", "#419dd9", "#d56ca5", "#80b653"];
const axes = new Intl.NumberFormat(persianLocale, { notation: "compact", maximumFractionDigits: 1 });
const date = new Intl.DateTimeFormat(persianLocale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const kinds = ["INCOME", "EXPENSE"] as const;
const labels = { INCOME: "درآمد", EXPENSE: "هزینه" };

type ChartMode = { bars: boolean; setBars: (bars: boolean) => void };

function Trend({ report, selected, select, currency, bars, setBars }: ChartMode & {
  report: Report;
  selected: number | null;
  select: (index: number | null) => void;
  currency: string;
}) {
  const gradient = useId();
  const [hover, setHover] = useState<number | null>(null);
  const { buckets } = report;
  const index = hover ?? selected;
  const active = index === null ? null : buckets[index];
  const peak = Math.max(1, ...buckets.flatMap((b) => kinds.map((kind) => Number(b[kind]))));
  const unit = 10 ** Math.floor(Math.log10(peak / 4));
  const maximum = 4 * Math.ceil(peak / (4 * unit)) * unit;
  const x = (i: number) => 100 - 100 * (i + 0.5) / buckets.length;
  const y = (value: bigint) => 100 - 94 * Number(value) / maximum;

  return (
    <section className={styles.trend}>
      <div className={styles.heading}>
        <h2>روند درآمد و هزینه</h2>
        {selected === null ? <span>{currency}</span> : <a className={styles.chartLink} href="#report-entries">تراکنش‌های این بازه</a>}
      </div>
      <div className={styles.legend}>
        {kinds.map((kind) => <span key={kind} data-kind={kind}><i />{labels[kind]}</span>)}
        <div className={styles.chartMode} role="group" aria-label="نوع نمودار">
          <button type="button" aria-label="نمودار خطی" aria-pressed={!bars} onClick={() => setBars(false)}><ChartSpline size={17} /></button>
          <button type="button" aria-label="نمودار ستونی" aria-pressed={bars} onClick={() => setBars(true)}><ChartColumn size={17} /></button>
        </div>
      </div>
      <div className={styles.graph} data-bars={bars}>
        {[0, 1, 2, 3, 4].map((n) => (
          <span key={n} className={styles.tick} style={{ bottom: n * 23.5 + "%" }}>
            <bdi dir="rtl">{axes.format(n * maximum / 400)}</bdi>
          </span>
        ))}
        {!bars && <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {kinds.map((kind) => {
            const points = buckets.map((bucket, i) => x(i) + "," + y(bucket[kind])).join(" ");
            return (
              <g key={kind} data-kind={kind}>
                <defs>
                  <linearGradient id={gradient + kind} x2="0" y2="1">
                    <stop stopColor="currentColor" stopOpacity=".22" />
                    <stop offset="1" stopColor="currentColor" stopOpacity=".02" />
                  </linearGradient>
                </defs>
                <polygon points={x(0) + ",100 " + points + " " + x(buckets.length - 1) + ",100"}
                  fill={"url(#" + gradient + kind + ")"} />
                <polyline points={points} fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke"
                  strokeWidth="2.6" strokeLinejoin="round" />
              </g>
            );
          })}
        </svg>}
        {buckets.map((bucket, i) => (
          <button key={i} className={styles.point} type="button" aria-pressed={i === selected}
            aria-label={bucket.range + "، درآمد " + formatTotal(bucket.INCOME) + "، هزینه " + formatTotal(bucket.EXPENSE) + " " + currency}
            onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(i)} onBlur={() => setHover(null)}
            onClick={() => select(i === selected ? null : i)}>
            {kinds.map((kind) => <i key={kind} data-kind={kind} style={bars ? { height: 100 - y(bucket[kind]) + "%" } : { top: y(bucket[kind]) + "%" }} />)}
            <span dir="rtl">{bucket.label}</span>
          </button>
        ))}
        {active && <div dir="rtl" className={styles.tooltip} style={(index ?? 0) < buckets.length / 2 ? { left: 0 } : { right: 0 }}>
          <b>{active.range}</b>
          {kinds.map((kind) => <span key={kind}>{labels[kind]} {formatTotal(active[kind])} {currency}</span>)}
        </div>}
      </div>
    </section>
  );
}

function ReportBody({ rows, period, currency, cursor, move, ...mode }: ChartMode & {
  rows: Transaction[];
  period: Period;
  currency: string;
  cursor: number;
  move: (day: number) => void;
}) {
  const today = dayNumber(new Date());
  const report = useMemo(() => buildReport(rows, period, today, cursor), [rows, period, today, cursor]);
  const [kind, setKind] = useState<FlowType>("EXPENSE");
  const [bucket, setBucket] = useState<number | null>(null);
  const [category, setCategory] = useState<{ id: string; name: string } | null>(null);
  const range = bucket === null ? null : report.buckets[bucket];
  const breakdown = range ?? report;
  const groups = useMemo(() => byCategory(breakdown.rows, kind), [breakdown, kind]);
  const group = groups.find((item) => item.id === category?.id);
  const selectedRows = category ? group?.rows ?? [] : breakdown.rows;
  const { INCOME, EXPENSE } = report.totals;
  const previous = report.previous;
  const sum = Number(range ? range[kind] : report.totals[kind]);
  let angle = 0;
  const segments: string[] = [];
  for (const [index, item] of groups.entries()) {
    const start = angle;
    angle += 360 * Number(item.amount) / sum;
    const color = palette[index % palette.length];
    segments.push((group && item.id !== group.id ? color + "48" : color) + " " + start + "deg " + angle + "deg");
  }

  return (
    <>
      <div className={styles.dates}>
        {period === "month" && <div className={styles.month}>
          <button type="button" aria-label="ماه قبل" onClick={() => move(report.start - 1)}><ChevronRight size={17} /></button>
          <strong aria-live="polite">{month.format(report.start * 86400000)}</strong>
          <button type="button" aria-label="ماه بعد" disabled={report.next > today} onClick={() => move(report.next)}><ChevronLeft size={17} /></button>
        </div>}
        <span><CalendarDays size={15} />{span(report.start, report.end)}</span>
        {previous && <span>مقایسه با {span(report.previousStart, report.previousEnd)}</span>}
      </div>
      <div className={styles.metrics}>
        {[
          { title: "خالص جریان نقدی", value: INCOME - EXPENSE, before: previous && previous.INCOME - previous.EXPENSE, icon: Wallet },
          { title: "درآمد", value: INCOME, before: previous?.INCOME, icon: ArrowDownLeft },
          { title: "هزینه", value: EXPENSE, before: previous?.EXPENSE, icon: ArrowUpRight },
        ].map(({ title, value, before, icon: Icon }) => (
          <article key={title}>
            <span><Icon size={20} />{title}</span>
            <strong><bdi dir="ltr">{formatTotal(value)}</bdi> <small>{currency}</small></strong>
            {before != null && <small className={styles.delta}>
              <bdi dir="ltr" data-gain={value === before ? "neutral" : (value > before) !== (title === labels.EXPENSE)}>
                {value > before ? "+" : ""}{formatTotal(value - before)}
              </bdi> {currency} نسبت به قبل
            </small>}
          </article>
        ))}
      </div>
      {report.rows.length ? (
        <>
          <div className={styles.charts}>
            <Trend {...mode} report={report} currency={currency} selected={bucket}
              select={setBucket} />
            <section>
              <div className={styles.heading}>
                <h2>سهم دسته‌ها</h2>
                <select aria-label="نوع دسته‌بندی" value={kind} onChange={(event) => {
                  setKind(event.target.value as FlowType);
                  setCategory(null);
                }}>
                  <option value="EXPENSE">هزینه</option>
                  <option value="INCOME">درآمد</option>
                </select>
              </div>
              {range && <button className={styles.filter} onClick={() => setBucket(null)}
                aria-label="حذف فیلتر بازه">{range.range}<X size={15} /></button>}
              {sum > 0 ? (
                <>
                  <div className={styles.ring} style={{ background: "conic-gradient(" + segments.join(",") + ")" }}>
                    <div>
                      <strong>{formatAmount(group ? Math.round(Number(group.amount) / sum * 100) : groups.length)}
                        {group ? "٪" : ""}</strong>
                      {group ? <a className={styles.chartLink} href="#report-entries">ریز تراکنش‌ها</a> : <span>دسته</span>}
                    </div>
                  </div>
                  <div className={styles.categories}>
                    {groups.map((item, i) => (
                      <button key={item.id} type="button" aria-pressed={category?.id === item.id}
                        onClick={() => {
                          setCategory(item.id === category?.id ? null : { id: item.id, name: item.name });
                        }}>
                        <i style={{ background: palette[i % palette.length] }} />
                        <span>{item.name}</span>
                        <small>{formatAmount(Math.round(Number(item.amount) / sum * 100))}٪</small>
                        <b>{formatTotal(item.amount)} {currency}</b>
                      </button>
                    ))}
                  </div>
                </>
              ) : <p className={styles.noCategory}>{kind === "EXPENSE" ? "در این بازه هزینه‌ای ثبت نشده" : "در این بازه درآمدی ثبت نشده"}</p>}
            </section>
          </div>
          <section id="report-entries" className={styles.entries} tabIndex={-1}>
            <div className={styles.heading}>
              <h2>ریز تراکنش‌ها <small aria-live="polite">{formatAmount(selectedRows.length)} مورد</small></h2>
              {range && <button className={styles.filter} onClick={() => setBucket(null)}>
                {range.range} <X size={15} />
              </button>}
              {category && <button className={styles.filter} onClick={() => setCategory(null)}>
                {category.name} <X size={15} />
              </button>}
            </div>
            <TransactionList key={[category?.id, bucket].join(":")} rows={selectedRows} searchable
              allowedTypes={category ? [kind] : kinds} />
          </section>
        </>
      ) : (
        <section className={styles.empty}>
          <Image src="/landing/chart.webp" width={94} height={94} alt="" unoptimized />
          <h2>در این بازه درآمد یا هزینه‌ای ثبت نشده</h2>
          <p>با ثبت تراکنش، روند گردش پول و سهم هر دسته رو اینجا می‌بینی</p>
          <Link href="/transactions"><Plus size={18} />ثبت تراکنش</Link>
        </section>
      )}
    </>
  );
}

export function Reports({ totals, transactions, accounts }: {
  totals: Record<string, number | string>;
  transactions: Transaction[];
  accounts: Account[];
}) {
  const { user } = useAuth();
  const [bars, setBars] = useState(false);
  const [period, setPeriod] = useState<Period>(30);
  const [cursor, setCursor] = useState(() => dayNumber(new Date()));
  const [accountId, setAccountId] = useState("");
  const preferred = user?.preferredCurrency ?? "TOMAN";
  const alternative = preferred === "TOMAN" ? "RIAL" : "TOMAN";
  const account = accounts.find(({ id }) => id === accountId);
  const currency = account?.currency ?? (accountId === alternative ? alternative : preferred);
  const multipleCurrencies = accounts.some((item) => item.currency === alternative);
  const rows = transactions.filter((entry) => entry.account.currency === currency &&
    (!account || entry.account.id === account.id));

  return (
    <div className={`${styles.reports} motion-enter`}>
      <div className={styles.tools}>
        <div className={styles.period} role="group" aria-label="بازه گزارش">
          {periods.map((days) => (
            <button type="button" key={days} aria-pressed={days === period}
              onClick={() => { setPeriod(days); setCursor(dayNumber(new Date())); }}>
              {days === "month" ? "ماه شمسی" : days ? formatAmount(days) + " روز" : "همه"}
            </button>
          ))}
        </div>
        <select aria-label="حساب گزارش" value={accountId} onChange={(event) => setAccountId(event.target.value)}>
          <option value="">{multipleCurrencies ? "همه حساب‌ها · " + currencyLabel[preferred] : "همه حساب‌ها"}</option>
          {multipleCurrencies && <option value={alternative}>همه حساب‌ها · {currencyLabel[alternative]}</option>}
          {accounts.map(({ id, name, currency }) => (
            <option key={id} value={id}>{name}{multipleCurrencies ? " · " + currencyLabel[currency] : ""}</option>
          ))}
        </select>
      </div>
      <ReportBody bars={bars} setBars={setBars} key={[period, cursor, accountId].join(":")} cursor={cursor} move={setCursor}
        rows={rows} currency={currencyLabel[currency]} period={period} />
      <section>
        <div className={styles.heading}><h2><ChartSpline size={20} />نمای مالی کلی</h2><span>همه حساب‌های {currencyLabel[preferred]}ی · بدون فیلتر زمانی</span></div>
        <dl className={styles.overview}>
          {Object.entries(totals).map(([label, amount]) => (
            <div key={label}>
              <dt>{label.replaceAll("_", " ")}{label === "درآمد" || label === "هزینه" ? " کل" : ""}</dt>
              <dd>{formatAmount(amount)} <small>{currencyLabel[preferred]}</small></dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
