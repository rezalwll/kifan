"use client";

import { useState, type ReactNode } from "react";
import { Plus, Search, type LucideIcon } from "lucide-react";
import { formatAmount, normalizeSearch } from "../lib/format";
import styles from "./ledger.module.css";

export function Ledger({ form, action, title, icon: Icon, children, empty, count, tools }: {
  form: ReactNode;
  action: string;
  title: string;
  icon: LucideIcon;
  children: ReactNode;
  empty: string;
  count: number | undefined;
  tools?: ReactNode;
}) {
  return (
    <div className={styles.layout}>
      <section className={styles.panel}>
        <header>
          <Icon size={22} />
          <h2>{title}</h2>
          {count !== undefined && <span>{formatAmount(count)} مورد</span>}
          <a href="#ledger-editor" className={styles.jump}><Plus size={16} />{action}</a>
        </header>
        {count === undefined ? (
          <p className={styles.message}>در انتظار دریافت اطلاعات</p>
        ) : count === 0 ? (
          <div className={styles.empty}>
            <Icon size={34} />
            <p>{empty}</p>
          </div>
        ) : (
          <>
            {tools}
            {children}
          </>
        )}
      </section>
      <div className={styles.editor} id="ledger-editor" tabIndex={-1}>{form}</div>
    </div>
  );
}

export function RecordRow({ icon: Icon, tone = "green", name, details, value, children }: {
  icon: LucideIcon;
  tone?: "green" | "coral" | "gold" | "violet" | "blue";
  name: string;
  details?: ReactNode;
  value?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <article className={styles.record}>
      <div className={styles.line}>
        <span className={styles[tone]}><Icon size={20} /></span>
        <div>
          <h3>{name}</h3>
          {details && <div className={styles.detail}>{details}</div>}
        </div>
        {value != null && <strong>{value}</strong>}
      </div>
      {children}
    </article>
  );
}

export function Progress({ label, value, total }: { label: string; value: number; total: number }) {
  const ratio = total > 0 ? Math.max(0, Math.min(1, value / total)) : 0;
  return (
    <div className={styles.progress}>
      <span>{label}</span>
      <b>{formatAmount(Math.floor(ratio * 100))}٪</b>
      <progress aria-label={label} max={1} value={ratio} />
    </div>
  );
}

export function SearchableList<T>({ rows, search, render, placeholder }: {
  rows: T[];
  search: (row: T) => string;
  render: (row: T) => ReactNode;
  placeholder: string;
}) {
  const [query, setQuery] = useState("");
  const term = normalizeSearch(query);
  const matches = rows.filter((row) => normalizeSearch(search(row)).includes(term));
  return (
    <>
      <label className={styles.search}>
        <Search size={18} />
        <input type="search" placeholder={placeholder} aria-label={placeholder} value={query}
          onChange={(event) => setQuery(event.target.value)} />
      </label>
      {matches.length ? matches.map(render) : <p className={styles.message}>نتیجه‌ای پیدا نشد.</p>}
    </>
  );
}
