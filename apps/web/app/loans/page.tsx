"use client";

import { useCallback, useState } from "react";
import { DataForm } from "../../components/data-form";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { formatAmount } from "../../lib/format";
import { api } from "../../lib/api";

export default function LoansPage() {
  const { accessToken, user } = useAuth();
  const [loans, setLoans] = useState<Array<Record<string, unknown>>>([]);
  const [name, setName] = useState("");
  const [principalAmount, setPrincipalAmount] = useState("");
  const [installmentAmount, setInstallmentAmount] = useState("");

  const [count, setCount] = useState("12");
  const [day, setDay] = useState("10");
  const [startDate, setStartDate] = useState("");

  const refresh = useCallback(async () => {
    if (!accessToken) return;
    setLoans(await api.loans(accessToken));
  }, [accessToken]);

  return (
    <ProtectedPage>
      <AppShell title="وام‌ها">
        <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <DataForm load={refresh} save={async () => {
            if (!accessToken) return;
            await api.createLoan(accessToken, {
              name,
              principalAmount,
              installmentAmount,
              numberOfInstallments: Number(count),
              startDate,
              monthlyDueDay: Number(day),
              status: "ACTIVE",
            });
            setName("");
            setPrincipalAmount("");
            setInstallmentAmount("");
          }}>
            <h2 className="text-xl font-black">ثبت وام</h2>
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" aria-label="نام وام" placeholder="نام وام" required value={name} onChange={(event) => setName(event.target.value)} />
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" aria-label="اصل وام" placeholder="اصل وام" required inputMode="numeric" value={principalAmount} onChange={(event) => setPrincipalAmount(event.target.value)} />
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" aria-label="مبلغ هر قسط" placeholder="مبلغ هر قسط" required inputMode="numeric" value={installmentAmount} onChange={(event) => setInstallmentAmount(event.target.value)} />
            <label className="block">تاریخ شروع
              <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3" value={startDate} onChange={(e) => setStartDate(e.target.value)} type="date" required />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label>تعداد اقساط<input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3" type="number" min="1" max="1200" required value={count} onChange={(e) => setCount(e.target.value)} /></label>
              <label>روز ماه میلادی<input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3" type="number" min="1" max="31" required value={day} onChange={(e) => setDay(e.target.value)} /></label>
            </div>
            <button className="w-full rounded-2xl bg-[var(--brand)] px-4 py-3 font-bold text-white">ثبت وام</button>
          </DataForm>
          <div className="grid gap-4">
            {loans.map((loan) => (
              <article key={String(loan.id)} className="glass rounded-[1.75rem] p-5">
                <h3 className="text-xl font-bold">{String(loan.name)}</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">اصل وام: {formatAmount(loan.principalAmount)}</p>
                <p>{formatAmount(loan.numberOfInstallments)} قسط {formatAmount(loan.installmentAmount)} {user?.preferredCurrency === "RIAL" ? "ریالی" : "تومانی"}</p>
              </article>
            ))}
          </div>
        </section>
      </AppShell>
    </ProtectedPage>
  );
}
