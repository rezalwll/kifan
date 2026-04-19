"use client";

import { useEffect, useState } from "react";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { api } from "../../lib/api";

export default function DashboardPage() {
  const { accessToken } = useAuth();
  const [overview, setOverview] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    if (!accessToken) {
      return;
    }
    api.overview(accessToken).then(setOverview).catch(() => setOverview(null));
  }, [accessToken]);

  return (
    <ProtectedPage>
      <AppShell title="داشبورد">
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Object.entries(overview ?? {}).map(([label, value]) => (
            <article key={label} className="glass rounded-[1.75rem] p-5">
              <p className="text-sm text-[var(--muted)]">{label.replaceAll("_", " ")}</p>
              <p className="mt-3 text-2xl font-extrabold">
                {new Intl.NumberFormat("fa-IR").format(value)} تومان
              </p>
            </article>
          ))}
          {!overview ? (
            <article className="glass rounded-[1.75rem] p-5">
              <p className="text-sm text-[var(--muted)]">وضعیت</p>
              <p className="mt-3 text-xl font-bold">هنوز داده‌ای ثبت نشده است</p>
            </article>
          ) : null}
        </section>
      </AppShell>
    </ProtectedPage>
  );
}
