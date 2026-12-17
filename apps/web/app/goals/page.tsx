"use client";

import { useCallback, useState } from "react";
import { DataForm } from "../../components/data-form";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { formatAmount } from "../../lib/format";
import { api } from "../../lib/api";

export default function GoalsPage() {
  const { accessToken } = useAuth();
  const [goals, setGoals] = useState<Array<Record<string, unknown>>>([]);
  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");

  const refresh = useCallback(async () => {
    if (!accessToken) return;
    setGoals(await api.goals(accessToken));
  }, [accessToken]);

  return (
    <ProtectedPage>
      <AppShell title="اهداف مالی">
        <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <DataForm load={refresh} save={async () => {
            if (!accessToken) return;
            await api.createGoal(accessToken, { name, targetAmount, currentAmount: "0", status: "ACTIVE" });
            setName("");
            setTargetAmount("");
          }}>
            <h2 className="text-xl font-black">تعریف هدف مالی</h2>
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" aria-label="نام هدف" placeholder="نام هدف" required value={name} onChange={(event) => setName(event.target.value)} />
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" aria-label="مبلغ هدف" placeholder="مبلغ هدف" required inputMode="numeric" value={targetAmount} onChange={(event) => setTargetAmount(event.target.value)} />
            <button className="w-full rounded-2xl bg-[var(--brand)] px-4 py-3 font-bold text-white">ثبت هدف</button>
          </DataForm>
          <div className="grid gap-4">
            {goals.map((goal) => (
              <article key={String(goal.id)} className="glass rounded-[1.75rem] p-5">
                <h3 className="text-xl font-bold">{String(goal.name)}</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">هدف: {formatAmount(goal.targetAmount)}</p>
              </article>
            ))}
          </div>
        </section>
      </AppShell>
    </ProtectedPage>
  );
}
