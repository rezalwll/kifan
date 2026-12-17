"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./auth-provider";

const items = [
  { href: "/dashboard", label: "داشبورد" },
  { href: "/accounts", label: "حساب‌ها" },
  { href: "/categories", label: "دسته‌بندی‌ها" },
  { href: "/transactions", label: "تراکنش‌ها" },
  { href: "/reports", label: "گزارش‌ها" },
  { href: "/people", label: "افراد" },
  { href: "/debts", label: "بدهی و طلب" },
  { href: "/checks", label: "چک‌ها" },
  { href: "/assets", label: "دارایی‌ها" },
  { href: "/goals", label: "اهداف" },
  { href: "/loans", label: "وام‌ها" },
];

export function AppShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <div className="safe-pt safe-pb mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="glass flex flex-col gap-4 rounded-[2rem] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-[var(--muted)]">{user?.fullName ?? "کاربر"}</p>
          <h1 className="text-3xl font-black">{title}</h1>
        </div>
        <button
          onClick={logout}
          className="rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-3 text-sm font-bold"
        >
          خروج
        </button>
      </header>

      <nav className="glass flex flex-wrap gap-2 rounded-[1.75rem] p-3">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={pathname === item.href ? "page" : undefined}
            className={`rounded-2xl px-4 py-3 text-sm font-bold transition ${
              pathname === item.href
                ? "bg-[var(--brand)] text-white"
                : "bg-[var(--card)] text-[var(--foreground)]"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <main>{children}</main>
    </div>
  );
}
