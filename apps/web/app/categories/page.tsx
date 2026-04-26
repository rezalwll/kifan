"use client";

import { useCallback, useEffect, useState } from "react";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { api } from "../../lib/api";

export default function CategoriesPage() {
  const { accessToken } = useAuth();
  const [categories, setCategories] = useState<Array<Record<string, unknown>>>([]);
  const [name, setName] = useState("");
  const [type, setType] = useState<"EXPENSE" | "INCOME">("EXPENSE");

  const refresh = useCallback(async () => {
    if (!accessToken) return;
    setCategories(await api.categories(accessToken));
  }, [accessToken]);

  useEffect(() => {
    const timer = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  return (
    <ProtectedPage>
      <AppShell title="دسته‌بندی‌ها">
        <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <form
            className="glass space-y-4 rounded-[1.75rem] p-5"
            onSubmit={async (event) => {
              event.preventDefault();
              if (!accessToken) return;
              await api.createCategory(accessToken, { name, type });
              setName("");
              await refresh();
            }}
          >
            <h2 className="text-xl font-black">افزودن دسته‌بندی</h2>
            <input
              className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none"
              placeholder="نام دسته‌بندی"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <select
              className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none"
              value={type}
              onChange={(event) => setType(event.target.value as "EXPENSE" | "INCOME")}
            >
              <option value="EXPENSE">هزینه</option>
              <option value="INCOME">درآمد</option>
            </select>
            <button className="w-full rounded-2xl bg-[var(--brand)] px-4 py-3 font-bold text-white">
              ثبت دسته‌بندی
            </button>
          </form>
          <div className="grid gap-4">
            {categories.map((category) => (
              <article key={String(category.id)} className="glass rounded-[1.75rem] p-5">
                <h3 className="text-xl font-bold">{String(category.name)}</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  نوع: {category.type === "INCOME" ? "درآمد" : "هزینه"}
                </p>
              </article>
            ))}
          </div>
        </section>
      </AppShell>
    </ProtectedPage>
  );
}
