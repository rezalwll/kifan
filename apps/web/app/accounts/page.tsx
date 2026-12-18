"use client";

import { useCallback, useState } from "react";
import { AccountForm } from "../../components/account-form";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { formatAmount } from "../../lib/format";
import { api } from "../../lib/api";

export default function AccountsPage() {
  const { accessToken } = useAuth();
  const [accounts, setAccounts] = useState<Array<Record<string, unknown>>>([]);
  const refresh = useCallback(async () => {
    if (!accessToken) return;
    setAccounts(await api.accounts(accessToken));
  }, [accessToken]);

  return (
    <ProtectedPage>
      <AppShell title="حساب‌ها">
        <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <AccountForm load={refresh} />
          <div className="grid content-start gap-4">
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
