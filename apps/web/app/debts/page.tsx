"use client";

import { useCallback, useEffect, useState } from "react";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { api } from "../../lib/api";

export default function DebtsPage() {
  const { accessToken } = useAuth();
  const [debts, setDebts] = useState<Array<Record<string, unknown>>>([]);
  const [people, setPeople] = useState<Array<Record<string, unknown>>>([]);
  const [personId, setPersonId] = useState("");
  const [type, setType] = useState<"OWES_ME" | "I_OWE">("OWES_ME");
  const [amount, setAmount] = useState("");

  const refresh = useCallback(async () => {
    if (!accessToken) return;
    const [nextDebts, nextPeople] = await Promise.all([
      api.debts(accessToken),
      api.people(accessToken),
    ]);
    setDebts(nextDebts);
    setPeople(nextPeople);
    if (nextPeople[0]?.id) setPersonId((current) => current || String(nextPeople[0]?.id));
  }, [accessToken]);

  useEffect(() => {
    const timer = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  return (
    <ProtectedPage>
      <AppShell title="طلب و بدهی">
        <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <form className="glass space-y-4 rounded-[1.75rem] p-5" onSubmit={async (event) => {
            event.preventDefault();
            if (!accessToken || !personId) return;
            await api.createDebt(accessToken, { personId, type, amount, settledAmount: "0" });
            setAmount("");
            await refresh();
          }}>
            <h2 className="text-xl font-black">ثبت رکورد جدید</h2>
            <select className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" value={personId} onChange={(event) => setPersonId(event.target.value)}>
              {people.map((person) => <option key={String(person.id)} value={String(person.id)}>{String(person.name)}</option>)}
            </select>
            <select className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" value={type} onChange={(event) => setType(event.target.value as "OWES_ME" | "I_OWE")}>
              <option value="OWES_ME">دیگران به من بدهکارند</option>
              <option value="I_OWE">من بدهکارم</option>
            </select>
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" placeholder="مبلغ" value={amount} onChange={(event) => setAmount(event.target.value)} />
            <button className="w-full rounded-2xl bg-[var(--brand)] px-4 py-3 font-bold text-white">ثبت بدهی</button>
          </form>
          <div className="grid gap-4">
            {debts.map((item) => (
              <article key={String(item.id)} className="glass rounded-[1.75rem] p-5">
                <h3 className="text-xl font-bold">{item.type === "OWES_ME" ? "دریافتنی" : "پرداختنی"}</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">مبلغ: {new Intl.NumberFormat("fa-IR").format(Number(item.amount ?? 0))}</p>
              </article>
            ))}
          </div>
        </section>
      </AppShell>
    </ProtectedPage>
  );
}
