"use client";

import { FormNotice } from "./form-notice";
import { ValidatedForm } from "./validated-form";
import { NumericInput } from "./numeric-input";
import { DataFormLoadErrorContext } from "./data-form";
import { useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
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
  const [loadError, setLoadError] = useState(false);

  return (
    <div className={`${styles.layout} motion-enter`} dir="rtl">
      <div className={styles.editor} id="ledger-editor" tabIndex={-1}>
        <DataFormLoadErrorContext.Provider value={setLoadError}>{form}</DataFormLoadErrorContext.Provider>
      </div>
      <section className={styles.panel} aria-busy={count === undefined && !loadError}>
        <header>
          <Icon size={22} />
          <h2>{title}</h2>
          {count !== undefined && <span>{formatAmount(count)} مورد</span>}
          <a href="#ledger-editor" className={styles.jump}><Plus size={16} />{action}</a>
        </header>
        {count === undefined ? (
          loadError && <p className={styles.message}>فهرست در دسترس نیست</p>
        ) : count === 0 ? (
          <div className={`${styles.empty} motion-enter`}>
            <Icon size={34} />
            <p>{empty}</p>
          </div>
        ) : (
          <div className="motion-enter">
            {tools}
            {children}
          </div>
        )}
      </section>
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

export function EditAmount({ title, label, initial, update, optional = false }: {
  title: string;
  label: string;
  initial: string;
  update: (amount: string) => Promise<void>;
  optional?: boolean;
}) {
  const [amount, setAmount] = useState(initial);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  return (
    <details>
      <summary>{title}</summary>
      <ValidatedForm className={styles.inline} action={async () => {
        setMessage("");
        try {
          await update(amount);
          setError(false);
          setMessage("تغییرات ذخیره شد");
        } catch (failure) {
          setError(true);
          setMessage(failure instanceof Error ? failure.message : "به‌روزرسانی انجام نشد");
        }
      }}>
        <label>
          {label}
          <NumericInput required={!optional} value={amount} onValueChange={(value) => {
            setAmount(value);
            setMessage("");
          }} />
        </label>
        <SaveAmount />
        {message && (error ? <FormNotice>{message}</FormNotice> : <p role="status">{message}</p>)}
      </ValidatedForm>
    </details>
  );
}

function SaveAmount() {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? "در حال ثبت…" : "ذخیره"}</button>;
}

export function Progress({ label, value, total, budget = false }: {
  label: string; value: number; total: number; budget?: boolean;
}) {
  const ratio = total > 0 ? Math.max(0, value / total) : value > 0 ? 1 : 0;
  const percentage = total > 0 ? formatAmount(Math.round(ratio * 1000) / 10) + "٪" : "—";
  return (
    <div className={styles.progress} data-over={budget && value > total}>
      <span>{label}</span>
      <b>{percentage}</b>
      <progress aria-label={label} aria-valuetext={percentage} max={1} value={Math.min(1, ratio)} />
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
      {matches.length ? matches.map(render) : <p className={styles.message}>نتیجه‌ای پیدا نشد</p>}
    </>
  );
}
