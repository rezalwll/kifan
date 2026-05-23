"use client";

import { useCallback, useEffect, useState } from "react";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { api } from "../../lib/api";

export default function LoansPage() {
  const { accessToken } = useAuth();
  const [loans, setLoans] = useState<Array<Record<string, unknown>>>([]);
  const [name, setName] = useState("");
  const [principalAmount, setPrincipalAmount] = useState("");
  const [installmentAmount, setInstallmentAmount] = useState("");

  const refresh = useCallback(async () => {
    if (!accessToken) return;
    setLoans(await api.loans(accessToken));
  }, [accessToken]);

  useEffect(() => {
    const timer = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  return (
    <ProtectedPage>
      <AppShell title="وام‌ها">
        <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <form className="glass space-y-4 rounded-[1.75rem] p-5" onSubmit={async (event) => {
            event.preventDefault();
            if (!accessToken) return;
            await api.createLoan(accessToken, {
              name,
              principalAmount,
              installmentAmount,
              numberOfInstallments: 12,
              startDate: new Date().toISOString(),
              monthlyDueDay: 10,
              status: "ACTIVE",
            });
            setName("");
            setPrincipalAmount("");
            setInstallmentAmount("");
            await refresh();
          }}>
            <h2 className="text-xl font-black">ثبت وام</h2>
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" placeholder="نام وام" value={name} onChange={(event) => setName(event.target.value)} />
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" placeholder="اصل وام" value={principalAmount} onChange={(event) => setPrincipalAmount(event.target.value)} />
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" placeholder="مبلغ هر قسط" value={installmentAmount} onChange={(event) => setInstallmentAmount(event.target.value)} />
            <button className="w-full rounded-2xl bg-[var(--brand)] px-4 py-3 font-bold text-white">ثبت وام</button>
          </form>
          <div className="grid gap-4">
            {loans.map((loan) => (
              <article key={String(loan.id)} className="glass rounded-[1.75rem] p-5">
                <h3 className="text-xl font-bold">{String(loan.name)}</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">اصل وام: {new Intl.NumberFormat("fa-IR").format(Number(loan.principalAmount ?? 0))}</p>
              </article>
            ))}
          </div>
        </section>
      </AppShell>
    </ProtectedPage>
  );
}
