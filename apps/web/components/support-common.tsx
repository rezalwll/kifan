"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatAmount } from "@/lib/format";
import { supportCategories, supportDate, supportStatuses, type TicketPreview, type SupportStatus } from "@/lib/support";
import { useAuth } from "./auth-provider";
import { FormNotice } from "./form-notice";
import styles from "./support.module.css";

export function usePanelData<T>(load: (token: string) => Promise<T>) {
  const { accessToken } = useAuth();
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{
    load: typeof load; token: string; revision: number; data?: T; error?: string;
  }>();
  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    void load(accessToken).then(
      (data) => { if (active) setResult({ load, token: accessToken, revision, data }); },
      (failure: unknown) => { if (active) setResult({ load, token: accessToken, revision, error: errorMessage(failure) }); },
    );
    return () => { active = false; };
  }, [accessToken, load, revision]);
  const current = result?.load === load && result.token === accessToken && result.revision === revision ? result : undefined;
  return { data: current?.data, error: current?.error, retry: () => setRevision((n) => n + 1) };
}

function errorMessage(failure: unknown) {
  return failure instanceof Error ? failure.message : "درخواست انجام نشد";
}

export function usePanelAction() {
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function run(action: () => Promise<void>) {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setError("");
    try { await action(); }
    catch (failure) { setError(errorMessage(failure)); }
    finally { busy.current = false; setPending(false); }
  }
  return { run, pending, error };
}

export function PanelError({ error, retry }: { error: string; retry: () => void }) {
  return <FormNotice>{error} <button type="button" className={styles.link} onClick={retry}>تلاش دوباره</button></FormNotice>;
}

export function SupportBadge({ status }: { status: SupportStatus }) {
  return <span className={styles.badge} data-status={status}>{supportStatuses[status]}</span>;
}

export function TicketCard({ ticket, admin = false }: { ticket: TicketPreview; admin?: boolean }) {
  const preview = ticket.messages[0];
  return (
    <Link href={`${admin ? "/admin/support" : "/support"}/${ticket.id}`} className={styles.ticket}>
      <div className={styles.row}><h3>{ticket.subject}</h3><SupportBadge status={ticket.status} /></div>
      <p className={styles.meta}>{admin && `${ticket.user.fullName} · `}{supportCategories[ticket.category]} · {supportDate(ticket.lastMessageAt)}</p>
      {preview && <p className={`${styles.muted} ${styles.preview}`}>{preview.isStaff ? "پشتیبانی · " : ""}{preview.body}</p>}
      <div className={styles.row}>
        <span className={styles.meta}>{formatAmount(ticket._count.messages)} پیام</span>
        <span className={styles.link}>مشاهده گفت‌وگو</span>
      </div>
    </Link>
  );
}

export function PageNav({ page, pageSize, total, onPage }: {
  page: number; pageSize: number; total: number; onPage: (page: number) => void;
}) {
  const pages = Math.ceil(total / pageSize);
  if (pages <= 1 && page === 1) return null;
  return (
    <nav className={styles.row} aria-label="صفحه‌بندی">
      <button type="button" className={styles.secondary} disabled={page <= 1} onClick={() => onPage(page - 1)}>صفحه قبل</button>
      <span className={styles.meta}>صفحه {formatAmount(page)} از {formatAmount(Math.max(1, pages))}</span>
      <button type="button" className={styles.secondary} disabled={page >= pages} onClick={() => onPage(page + 1)}>صفحه بعد</button>
    </nav>
  );
}
