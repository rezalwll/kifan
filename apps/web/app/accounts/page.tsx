"use client";

import { useCallback, useEffect, useState } from "react";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { api } from "../../lib/api";

export default function AccountsPage() {
  const { accessToken } = useAuth();
  const [accounts, setAccounts] = useState<Array<Record<string, unknown>>>([]);
  const [name, setName] = useState("");
  const [initialBalance, setInitialBalance] = useState("0");

  const refresh = useCallback(async () => {
    if (!accessToken) return;
    setAccounts(await api.accounts(accessToken));
  }, [accessToken]);

  useEffect(() => {
    const timer = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  return (
    <ProtectedPage>
      <AppShell title="حساب‌ها">
        <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <form
            className="glass space-y-4 rounded-[1.75rem] p-5"
            onSubmit={async (event) => {
              event.preventDefault();
              if (!accessToken) return;
              await api.createAccount(accessToken, {
                name,
                type: "WALLET",
                initialBalance,
                currency: "TOMAN",
              });
              setName("");
              setInitialBalance("0");
              await refresh();
            }}
          >
            <h2 className="text-xl font-black">افزودن حساب</h2>
            <input
              className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none"
              placeholder="نام حساب"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <input
              className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none"
              placeholder="موجودی اولیه"
              value={initialBalance}
              onChange={(event) => setInitialBalance(event.target.value)}
            />
            <button className="w-full rounded-2xl bg-[var(--brand)] px-4 py-3 font-bold text-white">
              ثبت حساب
            </button>
          </form>
          <div className="grid gap-4">
            {accounts.map((account) => (
              <article key={String(account.id)} className="glass rounded-[1.75rem] p-5">
                <h3 className="text-xl font-bold">{String(account.name)}</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  موجودی: {new Intl.NumberFormat("fa-IR").format(Number(account.currentBalance ?? 0))}
                </p>
              </article>
            ))}
          </div>
        </section>
      </AppShell>
    </ProtectedPage>
  );
}
