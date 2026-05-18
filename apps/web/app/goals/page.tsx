"use client";

import { useCallback, useEffect, useState } from "react";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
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

  useEffect(() => {
    const timer = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  return (
    <ProtectedPage>
      <AppShell title="اهداف مالی">
        <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <form className="glass space-y-4 rounded-[1.75rem] p-5" onSubmit={async (event) => {
            event.preventDefault();
            if (!accessToken) return;
            await api.createGoal(accessToken, { name, targetAmount, currentAmount: "0", status: "ACTIVE" });
            setName("");
            setTargetAmount("");
            await refresh();
          }}>
            <h2 className="text-xl font-black">تعریف هدف مالی</h2>
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" placeholder="نام هدف" value={name} onChange={(event) => setName(event.target.value)} />
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" placeholder="مبلغ هدف" value={targetAmount} onChange={(event) => setTargetAmount(event.target.value)} />
            <button className="w-full rounded-2xl bg-[var(--brand)] px-4 py-3 font-bold text-white">ثبت هدف</button>
          </form>
          <div className="grid gap-4">
            {goals.map((goal) => (
              <article key={String(goal.id)} className="glass rounded-[1.75rem] p-5">
                <h3 className="text-xl font-bold">{String(goal.name)}</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">هدف: {new Intl.NumberFormat("fa-IR").format(Number(goal.targetAmount ?? 0))}</p>
              </article>
            ))}
          </div>
        </section>
      </AppShell>
    </ProtectedPage>
  );
}
