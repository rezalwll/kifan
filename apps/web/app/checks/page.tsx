"use client";

import { useCallback, useEffect, useState } from "react";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { api } from "../../lib/api";

export default function ChecksPage() {
  const { accessToken } = useAuth();
  const [checks, setChecks] = useState<Array<Record<string, unknown>>>([]);
  const [amount, setAmount] = useState("");
  const [checkNumber, setCheckNumber] = useState("");
  const [bankName, setBankName] = useState("");

  const refresh = useCallback(async () => {
    if (!accessToken) return;
    setChecks(await api.checks(accessToken));
  }, [accessToken]);

  useEffect(() => {
    const timer = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  return (
    <ProtectedPage>
      <AppShell title="چک‌ها">
        <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <form className="glass space-y-4 rounded-[1.75rem] p-5" onSubmit={async (event) => {
            event.preventDefault();
            if (!accessToken) return;
            await api.createCheck(accessToken, {
              type: "ISSUED",
              amount,
              checkNumber,
              bankName,
              dueDate: new Date().toISOString(),
            });
            setAmount("");
            setCheckNumber("");
            setBankName("");
            await refresh();
          }}>
            <h2 className="text-xl font-black">ثبت چک</h2>
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" placeholder="مبلغ" value={amount} onChange={(event) => setAmount(event.target.value)} />
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" placeholder="شماره چک" value={checkNumber} onChange={(event) => setCheckNumber(event.target.value)} />
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" placeholder="نام بانک" value={bankName} onChange={(event) => setBankName(event.target.value)} />
            <button className="w-full rounded-2xl bg-[var(--brand)] px-4 py-3 font-bold text-white">ثبت چک</button>
          </form>
          <div className="grid gap-4">
            {checks.map((item) => (
              <article key={String(item.id)} className="glass rounded-[1.75rem] p-5">
                <h3 className="text-xl font-bold">چک {String(item.checkNumber)}</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">بانک: {String(item.bankName)}</p>
              </article>
            ))}
          </div>
        </section>
      </AppShell>
    </ProtectedPage>
  );
}
