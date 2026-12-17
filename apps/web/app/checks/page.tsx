"use client";

import { useCallback, useState } from "react";
import { DataForm } from "../../components/data-form";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { formatAmount } from "../../lib/format";
import { api } from "../../lib/api";

export default function ChecksPage() {
  const { accessToken } = useAuth();
  const [checks, setChecks] = useState<Array<Record<string, unknown>>>([]);
  const [amount, setAmount] = useState("");
  const [checkNumber, setCheckNumber] = useState("");
  const [bankName, setBankName] = useState("");

  const [dueDate, setDueDate] = useState("");
  const [type, setType] = useState("ISSUED");

  const refresh = useCallback(async () => {
    if (!accessToken) return;
    setChecks(await api.checks(accessToken));
  }, [accessToken]);

  return (
    <ProtectedPage>
      <AppShell title="چک‌ها">
        <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <DataForm load={refresh} save={async () => {
            if (!accessToken) return;
            await api.createCheck(accessToken, {
              type,
              amount,
              checkNumber,
              bankName,
              dueDate,
            });
            setAmount("");
            setCheckNumber("");
            setBankName("");
            setDueDate("");
          }}>
            <h2 className="text-xl font-black">ثبت چک</h2>
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" aria-label="مبلغ" placeholder="مبلغ" required inputMode="numeric" value={amount} onChange={(event) => setAmount(event.target.value)} />
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" aria-label="شماره چک" placeholder="شماره چک" required value={checkNumber} onChange={(event) => setCheckNumber(event.target.value)} />
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" aria-label="نام بانک" placeholder="نام بانک" required value={bankName} onChange={(event) => setBankName(event.target.value)} />
            <select aria-label="نوع چک" className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="ISSUED">پرداختی</option><option value="RECEIVED">دریافتی</option>
            </select>
            <label className="block">سررسید چک
              <input required className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </label>
            <button className="w-full rounded-2xl bg-[var(--brand)] px-4 py-3 font-bold text-white">ثبت چک</button>
          </DataForm>
          <div className="grid gap-4">
            {checks.map((item) => (
              <article key={String(item.id)} className="glass rounded-[1.75rem] p-5">
                <h3 className="text-xl font-bold">چک {item.type === "ISSUED" ? "پرداختی" : "دریافتی"} {String(item.checkNumber)}</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">بانک: {String(item.bankName)}</p>
                <p>{formatAmount(item.amount)} · سررسید {new Date(String(item.dueDate)).toLocaleDateString("fa-IR", {timeZone:"UTC"})}</p>
              </article>
            ))}
          </div>
        </section>
      </AppShell>
    </ProtectedPage>
  );
}
