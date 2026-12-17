"use client";

import { useCallback, useState } from "react";
import { DataForm } from "../../components/data-form";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { formatAmount } from "../../lib/format";
import { api } from "../../lib/api";

export default function AccountsPage() {
  const { accessToken, user } = useAuth();
  const [accounts, setAccounts] = useState<Array<Record<string, unknown>>>([]);
  const [name, setName] = useState("");
  const [initialBalance, setInitialBalance] = useState("0");

  const refresh = useCallback(async () => {
    if (!accessToken) return;
    setAccounts(await api.accounts(accessToken));
  }, [accessToken]);

  return (
    <ProtectedPage>
      <AppShell title="حساب‌ها">
        <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <DataForm load={refresh} save={async () => {
              if (!accessToken) return;
              await api.createAccount(accessToken, {
                name,
                type: "WALLET",
                initialBalance,
                currency: user?.preferredCurrency ?? "TOMAN",
              });
              setName("");
              setInitialBalance("0");
            }}
          >
            <h2 className="text-xl font-black">افزودن حساب</h2>
            <input
              className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none"
              aria-label="نام حساب" placeholder="نام حساب" required
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <input
              className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none"
              aria-label="موجودی اولیه" placeholder="موجودی اولیه" required inputMode="numeric"
              value={initialBalance}
              onChange={(event) => setInitialBalance(event.target.value)}
            />
            <button className="w-full rounded-2xl bg-[var(--brand)] px-4 py-3 font-bold text-white">
              ثبت حساب
            </button>
          </DataForm>
          <div className="grid gap-4">
            {accounts.map((account) => (
              <article key={String(account.id)} className="glass rounded-[1.75rem] p-5">
                <h3 className="text-xl font-bold">{String(account.name)}</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  موجودی: {formatAmount(account.currentBalance)} {account.currency === "RIAL" ? "ریال" : "تومان"}
                </p>
              </article>
            ))}
          </div>
        </section>
      </AppShell>
    </ProtectedPage>
  );
}
