"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, type ReactNode } from "react";
import {
  ArrowLeftRight, CalendarDays, ChartNoAxesCombined, Coins, HandCoins, Headphones,
  Landmark, LayoutDashboard, LogOut, Menu, ReceiptText, Tags, Target,
  ShieldCheck, UsersRound, Wallet, X, type LucideIcon,
} from "lucide-react";
import { iranTimeZone, persianLocale } from "../lib/format";
import { useAuth } from "./auth-provider";
import { UsageTracker } from "./usage-tracker";
import styles from "./app-shell.module.css";

type NavigationItem = { href: string; label: string; title?: string; icon: LucideIcon };

const groups: NavigationItem[][] = [
  [
    { href: "/dashboard", label: "داشبورد", icon: LayoutDashboard },
    { href: "/accounts", label: "حساب‌ها", icon: Wallet },
    { href: "/transactions", label: "تراکنش‌ها", icon: ArrowLeftRight },
    { href: "/reports", label: "گزارش‌ها", icon: ChartNoAxesCombined },
  ],
  [
    { href: "/assets", label: "دارایی‌ها", icon: Coins },
    { href: "/goals", label: "اهداف", title: "اهداف مالی", icon: Target },
    { href: "/debts", label: "بدهی و طلب", title: "طلب و بدهی", icon: HandCoins },
    { href: "/loans", label: "وام‌ها", icon: Landmark },
    { href: "/checks", label: "چک‌ها", icon: ReceiptText },
  ],
  [
    { href: "/categories", label: "دسته‌بندی‌ها", icon: Tags },
    { href: "/people", label: "افراد", icon: UsersRound },
    { href: "/support", label: "پشتیبانی", icon: Headphones },
  ],
];
const adminItem: NavigationItem = { href: "/admin", label: "مدیریت", icon: ShieldCheck };
const matches = (pathname: string, href: string) => pathname === href || pathname.startsWith(href + "/");

const dateFormat = new Intl.DateTimeFormat(persianLocale, { dateStyle: "long", timeZone: iranTimeZone });
const weekdayFormat = new Intl.DateTimeFormat(persianLocale, { weekday: "long", timeZone: iranTimeZone });

function Navigation({ close }: { close?: () => void }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <div className={styles.navigation}>
      <div className={styles.brand}>
        <Link href="/dashboard" onClick={close}>
          <Image src="/brand/pooliva-192.png" width={46} height={46} alt="" />
          پولیوا
        </Link>
        {close && <button aria-label="بستن منو" onClick={close}><X /></button>}
      </div>
      <nav aria-label="بخش‌های پولیوا">
        {(user?.isAdmin ? [...groups, [adminItem]] : groups).map((group) => (
          <div className={styles.group} key={group[0].href}>
            {group.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} onClick={close}
                aria-current={matches(pathname, href) ? "page" : undefined}>
                <Icon size={20} />{label}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <div className={styles.profile}>
        <span aria-hidden="true">{user?.fullName.charAt(0)}</span>
        <strong>{user?.fullName}</strong>
        <button aria-label="خروج" title="خروج" onClick={logout}><LogOut size={19} /></button>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const active = [...groups.flat(), adminItem].find(({ href }) => matches(pathname, href));
  const date = new Date();
  const today = dateFormat.format(date);
  const day = weekdayFormat.format(date);

  return (
    <div className={styles.shell}>
      <UsageTracker />
      <aside className={styles.sidebar}><Navigation /></aside>
      <dialog ref={drawer} className={styles.drawer} aria-label="منوی پولیوا"
        onClick={(event) => {
          if (event.target === event.currentTarget) drawer.current?.close();
        }}>
        <Navigation close={() => drawer.current?.close()} />
      </dialog>
      <div className={styles.workspace}>
        <header className={styles.header}>
          <Image className={styles.mark} src="/brand/pooliva-192.png" width={36} height={36} alt="پولیوا" />
          <h1>{active?.title ?? active?.label}</h1>
          <span><CalendarDays size={17} />{day}، {today}</span>
        </header>
        <main>{children}</main>
      </div>
      <nav className={styles.tabs} aria-label="دسترسی سریع">
        {groups[0].map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
            <Icon size={21} />{label}
          </Link>
        ))}
        <button aria-label="بیشتر، باز کردن منو" onClick={() => drawer.current?.showModal()}>
          <Menu size={21} />بیشتر
        </button>
      </nav>
    </div>
  );
}
