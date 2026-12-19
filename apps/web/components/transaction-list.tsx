"use client";

import { useState } from "react";
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Search } from "lucide-react";
import type { Transaction } from "../lib/api";
import { currencyLabel, formatAmount, iranTimeZone, normalizeSearch, persianLocale } from "../lib/format";
import { RecordRow } from "./ledger";
import styles from "./ledger.module.css";

const kinds = {
  EXPENSE: { icon: ArrowUpRight, label: "هزینه", tone: "coral", sign: "−" },
  INCOME: { icon: ArrowDownLeft, label: "درآمد", tone: "green", sign: "+" },
  TRANSFER: { icon: ArrowLeftRight, label: "انتقال", tone: "blue", sign: "" },
} as const;
const date = new Intl.DateTimeFormat(persianLocale, { dateStyle: "medium", timeZone: iranTimeZone });

const allTypes = Object.keys(kinds) as Transaction["type"][];

export function TransactionList({ rows, searchable = false, allowedTypes = allTypes }: {
  rows: Transaction[];
  searchable?: boolean;
  allowedTypes?: readonly Transaction["type"][];
}) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("");
  const [limit, setLimit] = useState(8);
  const term = normalizeSearch(query);
  const matches = rows.filter((row) => {
    if (kind && row.type !== kind) return false;
    if (!term) return true;
    const text = [row.description, row.account.name, row.toAccount?.name, row.category?.name, row.amount].join(" ");
    return normalizeSearch(text).includes(term);
  });

  return (
    <>
      {searchable && (
        <div className={styles.controls}>
          <label className={styles.search}>
            <Search size={18} />
            <input type="search" placeholder="شرح، حساب، دسته یا مبلغ" aria-label="جستجوی تراکنش‌ها"
              value={query} onChange={(event) => { setQuery(event.target.value); setLimit(8); }} />
          </label>
          {allowedTypes.length > 1 && <select aria-label="فیلتر نوع تراکنش" value={kind}
            onChange={(event) => { setKind(event.target.value); setLimit(8); }}>
            <option value="">همه انواع</option>
            {allowedTypes.map((id) => <option key={id} value={id}>{kinds[id].label}</option>)}
          </select>}
          {(term || kind) && <span className={styles.resultCount} role="status">{formatAmount(matches.length)} نتیجه</span>}
        </div>
      )}
      {matches.slice(0, limit).map((row) => {
        const { icon, label, tone, sign } = kinds[row.type];
        const description = row.description?.trim();
        const account = row.toAccount ? row.account.name + " به " + row.toAccount.name : row.account.name;
        return (
          <RecordRow key={row.id} icon={icon} tone={tone}
            name={description || row.category?.name || label}
            details={[account, description && row.category?.name, date.format(new Date(row.date))].filter(Boolean).join(" · ")}
            value={<span data-flow={row.type}>
              <bdi dir="ltr">{sign}{formatAmount(row.amount)}</bdi> {currencyLabel[row.account.currency]}
            </span>} />
        );
      })}
      {!matches.length && <p className={styles.message}>تراکنشی پیدا نشد.</p>}
      {matches.length > limit && (
        <button className={styles.more} onClick={() => setLimit(limit + 15)}>نمایش بیشتر</button>
      )}
    </>
  );
}
