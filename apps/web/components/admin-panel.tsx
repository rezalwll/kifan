"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useState, type ReactNode } from "react";
import { BarChart3, Headphones, UsersRound } from "lucide-react";
import { api } from "@/lib/api";
import { formatAmount, persianLocale } from "@/lib/format";
import { supportDate, usageDuration } from "@/lib/support";
import { useAuth } from "./auth-provider";
import { FormNotice } from "./form-notice";
import { LoadingIndicator } from "./loading-indicator";
import { PageNav, PanelError, TicketCard, usePanelData } from "./support-common";
import styles from "./support.module.css";

const links = [
  { href: "/admin", label: "نمای کلی", icon: BarChart3 },
  { href: "/admin/support", label: "پیام‌های پشتیبانی", icon: Headphones },
  { href: "/admin/users", label: "کاربران", icon: UsersRound },
];
const routeNames: Record<string, string> = {
  "/dashboard": "داشبورد", "/accounts": "حساب‌ها", "/transactions": "تراکنش‌ها", "/reports": "گزارش‌ها",
  "/assets": "دارایی‌ها", "/goals": "اهداف", "/debts": "بدهی و طلب", "/loans": "وام‌ها", "/checks": "چک‌ها",
  "/categories": "دسته‌بندی‌ها", "/people": "افراد", "/support": "پشتیبانی", "/support/:id": "گفت‌وگوی پشتیبانی",
  "/admin": "مدیریت", "/admin/support": "صندوق پشتیبانی", "/admin/support/:id": "بررسی درخواست", "/admin/users": "کاربران",
};
const chartDate = new Intl.DateTimeFormat(persianLocale, { month: "short", day: "numeric", timeZone: "UTC" });

export function AdminPanel({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const pathname = usePathname();
  if (!user?.isAdmin) return <FormNotice>دسترسی مدیریت لازم است</FormNotice>;
  return (
    <>
      <nav className={styles.tabs} aria-label="مدیریت پولیوا">
        {links.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} aria-current={pathname === href || pathname.startsWith(href + "/") && href !== "/admin" ? "page" : undefined}>
            <Icon size={17} />{label}
          </Link>
        ))}
      </nav>
      {children}
    </>
  );
}

export function AdminOverview() {
  const { data, error, retry } = usePanelData(api.adminOverview);
  if (error) return <PanelError error={error} retry={retry} />;
  if (!data) return <LoadingIndicator />;
  const metrics = [
    { label: "کل کاربران", value: formatAmount(data.userCount) },
    { label: "کاربران جدید در ۷ روز", value: formatAmount(data.newUsers) },
    { label: "کاربران فعال در ۷ روز", value: formatAmount(data.activeUsers) },
    { label: "بازدید صفحات", value: formatAmount(data.pageViews) },
    { label: "زمان استفاده", value: usageDuration(data.activeSeconds) },
    { label: "درخواست‌های باز", value: formatAmount(data.openTickets) },
  ];
  const highest = Math.max(1, ...data.dailyViews.map(({ views }) => views));
  return (
    <div className={`${styles.stack} motion-enter`}>
      <div className={styles.stats}>
        {metrics.map(({ label, value }) => (
          <article className={styles.card} key={label}>
            <h2 className={styles.muted}>{label}</h2><strong>{value}</strong>
          </article>
        ))}
      </div>
      <div className={styles.split}>
        <section className={styles.card}>
          <h2>بخش‌های پرکاربرد در ۳۰ روز</h2>
          {data.popularRoutes.length ? <ul className={styles.items}>
            {data.popularRoutes.map(({ path, views }) => (
              <li key={path} className={styles.row}><span>{routeNames[path] ?? path}</span><strong>{formatAmount(views)}</strong></li>
            ))}
          </ul> : <p className={styles.empty}>هنوز بازدیدی ثبت نشده</p>}
        </section>
        <section className={styles.card}>
          <h2>روند بازدید ۳۰ روز اخیر</h2>
          {data.dailyViews.length ? (
            <div className={styles.chart} role="img" aria-label={data.dailyViews.map(({ day, views }) =>
              `${chartDate.format(new Date(day))}, ${formatAmount(views)} بازدید`).join("، ")}>
              {data.dailyViews.map(({ day, views }) => (
                <div key={day} className={styles.bar} data-empty={!views} style={{ height: Math.max(3, views / highest * 100) + "%" }}
                  title={`${chartDate.format(new Date(day))} · ${formatAmount(views)} بازدید`} />
              ))}
            </div>
          ) : <p className={styles.empty}>هنوز بازدیدی ثبت نشده</p>}
        </section>
      </div>
      <section className={`${styles.card} ${styles.items}`}>
        <div className={styles.row}><h2>آخرین پیام‌های پشتیبانی</h2><Link href="/admin/support" className={styles.link}>مشاهده همه</Link></div>
        {data.recentTickets.length ? data.recentTickets.map((ticket) => <TicketCard key={ticket.id} ticket={ticket} admin />) :
          <p className={styles.empty}>هنوز درخواستی ثبت نشده</p>}
      </section>
    </div>
  );
}

export function AdminUsers() {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const load = useCallback((token: string) => api.adminUsers(token, new URLSearchParams({ q, page: String(page) })), [page, q]);
  const { data, error, retry } = usePanelData(load);

  return (
    <section className={`${styles.card} motion-enter`}>
      <div className={styles.row}>
        <h2>فهرست کاربران</h2>
        {data && <span className={styles.meta}>{formatAmount(data.total)} حساب کاربری</span>}
      </div>
      <form className={styles.filters} onSubmit={(event) => {
        event.preventDefault();
        setQ(String(new FormData(event.currentTarget).get("q") ?? "").trim());
        setPage(1);
      }}>
        <input name="q" maxLength={80} aria-label="جست‌وجوی کاربران" placeholder="نام یا ایمیل" />
        <button className={styles.button}>جست‌وجو</button>
      </form>
      {error ? <PanelError error={error} retry={retry} /> : !data ? <LoadingIndicator /> : (
        <div className={styles.stack}>
          {data.items.length ? (
            <div className={styles.table} tabIndex={0} role="region" aria-label="جدول کاربران">
              <table>
                <thead><tr>{["کاربر", "ایمیل", "عضویت", "آخرین فعالیت", "بازدید", "زمان استفاده"].map((label) => <th key={label} scope="col">{label}</th>)}</tr></thead>
                <tbody>
                  {data.items.map((user) => (
                    <tr key={user.id}>
                      <th scope="row">{user.fullName}{user.isAdmin && <span className={styles.badge}>مدیر</span>}</th>
                      <td><bdi dir="ltr">{user.email}</bdi></td>
                      <td>{supportDate(user.createdAt)}</td>
                      <td>{user.lastSeenAt ? supportDate(user.lastSeenAt) : "ثبت نشده"}</td>
                      <td>{formatAmount(user.totalPageViews)}</td>
                      <td>{usageDuration(user.totalActiveSeconds)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className={styles.empty}>کاربری با این مشخصات پیدا نشد</p>}
          <PageNav {...data} onPage={setPage} />
        </div>
      )}
    </section>
  );
}
