"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { ArrowRight, Check, Headphones, Send } from "lucide-react";
import { api } from "@/lib/api";
import { formatAmount } from "@/lib/format";
import {
  supportCategories, supportDate, supportPriorities, supportStatuses,
  type SupportCategory, type SupportPriority, type SupportStatus, type TicketThread,
} from "@/lib/support";
import { useAuth } from "./auth-provider";
import { FormNotice } from "./form-notice";
import { LoadingIndicator } from "./loading-indicator";
import { PageNav, PanelError, SupportBadge, TicketCard, usePanelAction, usePanelData } from "./support-common";
import { ValidatedForm } from "./validated-form";
import styles from "./support.module.css";

function NewTicketForm() {
  const { accessToken } = useAuth();
  const router = useRouter();
  const { run, pending, error } = usePanelAction();
  const [submitted, setSubmitted] = useState(false);
  return (
    <section className={styles.card}>
      <div className={styles.heading}><Headphones size={22} /><h2>درخواست جدید</h2></div>
      <p className={`${styles.muted} ${styles.intro}`}>مشکل، پیشنهاد یا پرسشت رو بفرست و پاسخ رو همین‌جا پیگیری کن</p>
      <ValidatedForm className={styles.form} onSubmit={(event) => {
        event.preventDefault();
        if (!accessToken || submitted) return;
        const values = new FormData(event.currentTarget);
        void run(async () => {
          const ticket = await api.createTicket(accessToken, {
            category: values.get("category") as SupportCategory,
            subject: String(values.get("subject") ?? "").trim(),
            message: String(values.get("message") ?? "").trim(),
          });
          setSubmitted(true);
          router.push(`/support/${ticket.id}`);
        });
      }}>
        <fieldset disabled={pending || submitted}>
          <label>نوع درخواست
            <select name="category" defaultValue="FEEDBACK">
              {Object.entries(supportCategories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          <label>موضوع<input name="subject" required minLength={3} maxLength={120} /></label>
          <label>توضیحات<textarea name="message" rows={5} required minLength={10} maxLength={5000} /></label>
          <button className={styles.button}><Send size={17} />{pending || submitted ? "در حال ارسال…" : "ارسال برای پشتیبانی"}</button>
        </fieldset>
        {error && <FormNotice>{error}</FormNotice>}
      </ValidatedForm>
    </section>
  );
}

export function SupportPanel({ admin = false }: { admin?: boolean }) {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ q: "", status: "" });
  const load = useCallback((token: string) => {
    if (!admin) return api.supportTickets(token, page);
    const query = new URLSearchParams({ page: String(page) });
    if (filters.q) query.set("q", filters.q);
    if (filters.status) query.set("status", filters.status);
    return api.supportInbox(token, query);
  }, [admin, page, filters]);
  const { data, error, retry } = usePanelData(load);

  return (
    <div className={`${admin ? styles.stack : styles.split} motion-enter`}>
      {!admin && <NewTicketForm />}
      <section className={styles.card}>
        <div className={styles.row}>
          <h2>{admin ? "صندوق پیام‌های پشتیبانی" : "گفت‌وگوهای شما"}</h2>
          {data && <span className={styles.meta}>{formatAmount(data.total)} درخواست</span>}
        </div>
        {admin && (
          <form className={styles.filters} onSubmit={(event) => {
            event.preventDefault();
            const values = new FormData(event.currentTarget);
            setPage(1);
            setFilters({ q: String(values.get("q") ?? "").trim(), status: String(values.get("status") ?? "") });
          }}>
            <input name="q" maxLength={80} aria-label="جست‌وجوی درخواست‌ها" placeholder="موضوع، نام کاربر یا ایمیل" />
            <select name="status" aria-label="وضعیت درخواست">
              <option value="">همه وضعیت‌ها</option>
              {Object.entries(supportStatuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
            <button className={styles.button}>اعمال فیلتر</button>
          </form>
        )}
        {error ? <PanelError error={error} retry={retry} /> : !data ? <LoadingIndicator /> : (
          <div className={styles.items}>
            {data.items.length ? data.items.map((ticket) => <TicketCard key={ticket.id} ticket={ticket} admin={admin} />) :
              <p className={styles.empty}>{admin ? "درخواستی مطابق فیلتر پیدا نشد" : "هنوز درخواست پشتیبانی ثبت نکرده‌ای"}</p>}
            <PageNav {...data} onPage={setPage} />
          </div>
        )}
      </section>
    </div>
  );
}

export function SupportThread({ id, admin = false }: { id: string; admin?: boolean }) {
  const { accessToken } = useAuth();
  const load = useCallback((token: string) => api.ticket(token, id, admin), [id, admin]);
  const { data, error, retry } = usePanelData(load);
  const [updated, setUpdated] = useState<TicketThread>();
  const action = usePanelAction();
  const ticket = updated ?? data;
  const back = admin ? "/admin/support" : "/support";
  if (error && !ticket) return <PanelError error={error} retry={retry} />;
  if (!ticket) return <LoadingIndicator />;
  const closed = ticket.status === "CLOSED";

  return (
    <div className={`${styles.thread} ${styles.stack} motion-enter`}>
      <Link href={back} className={styles.link}><ArrowRight size={17} />بازگشت به پشتیبانی</Link>
      <section className={`${styles.card} ${styles.stack}`}>
        <div className={styles.row}>
          <div><p className={styles.meta}>{supportCategories[ticket.category]}</p><h2>{ticket.subject}</h2></div>
          <SupportBadge status={ticket.status} />
        </div>
        <p className={styles.meta}>ثبت‌شده در {supportDate(ticket.createdAt)}</p>
        {admin && <p className={styles.muted}>{ticket.user.fullName} · <bdi dir="ltr">{ticket.user.email}</bdi></p>}
        <div className={styles.messages} aria-label="پیام‌های درخواست">
          {ticket.messages.map((message) => (
            <article key={message.id} className={styles.message} data-staff={message.isStaff}>
              <div className={styles.row}>
                <strong>{message.isStaff ? "پشتیبانی پولیوا" : ticket.user.fullName}</strong>
                <time dateTime={message.createdAt} className={styles.meta}>{supportDate(message.createdAt)}</time>
              </div>
              <p>{message.body}</p>
            </article>
          ))}
        </div>
        {action.error && <FormNotice>{action.error}</FormNotice>}
        {closed ? <p className={styles.muted}>این گفت‌وگو بسته شده است</p> : (
          <ValidatedForm className={styles.form} onSubmit={(event) => {
            event.preventDefault();
            if (!accessToken) return;
            const form = event.currentTarget;
            const message = String(new FormData(form).get("message") ?? "").trim();
            void action.run(async () => {
              setUpdated(await api.replyToTicket(accessToken, id, message, admin));
              form.reset();
            });
          }}>
            <fieldset disabled={action.pending}>
              <label>{admin ? "پاسخ پشتیبانی" : "پاسخ شما"}
                <textarea name="message" rows={4} required minLength={2} maxLength={5000} />
              </label>
              <div className={styles.actions}>
                <button className={styles.button}><Send size={17} />ارسال پاسخ</button>
                {!admin && ticket.status !== "RESOLVED" && (
                  <button type="button" className={styles.secondary} onClick={() => {
                    if (accessToken) void action.run(async () => setUpdated(await api.resolveTicket(accessToken, id)));
                  }}><Check size={17} />مشکلم حل شد</button>
                )}
              </div>
            </fieldset>
          </ValidatedForm>
        )}
      </section>
      {admin && (
        <section className={`${styles.card} ${styles.stack}`}>
          <h2>مدیریت درخواست</h2>
          <form key={ticket.status + ticket.priority} className={styles.form} onSubmit={(event) => {
            event.preventDefault();
            if (!accessToken) return;
            const values = new FormData(event.currentTarget);
            void action.run(async () => setUpdated(await api.updateTicket(accessToken, id, {
              status: values.get("status") as SupportStatus,
              priority: values.get("priority") as SupportPriority,
            })));
          }}>
            <fieldset disabled={action.pending}>
              <label>وضعیت<select name="status" defaultValue={ticket.status}>
                {Object.entries(supportStatuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select></label>
              <label>اولویت<select name="priority" defaultValue={ticket.priority}>
                {Object.entries(supportPriorities).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select></label>
              <button className={styles.button}>ذخیره وضعیت</button>
            </fieldset>
          </form>
        </section>
      )}
    </div>
  );
}
