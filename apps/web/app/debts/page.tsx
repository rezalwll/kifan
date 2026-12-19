"use client";

import { NumericInput } from "../../components/numeric-input";
import { useCallback, useState } from "react";
import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, HandCoins } from "lucide-react";
import { DataForm } from "../../components/data-form";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { Ledger, RecordRow, SearchableList } from "../../components/ledger";
import { currencyLabel, dueDateFormat, formatTotal, minorUnits } from "../../lib/format";
import { api, type Debt, type Person } from "../../lib/api";
import styles from "../../components/ledger.module.css";

const statuses = { OPEN: "باز", PARTIAL: "تسویهٔ جزئی", SETTLED: "تسویه‌شده" };

export default function DebtsPage() {
  const { accessToken, user } = useAuth();
  const [debts, setDebts] = useState<Debt[]>();
  const [people, setPeople] = useState<Person[]>([]);
  const [personId, setPersonId] = useState("");
  const [type, setType] = useState<"OWES_ME" | "I_OWE">("OWES_ME");
  const [amount, setAmount] = useState("");
  const currency = currencyLabel[user?.preferredCurrency ?? "TOMAN"];
  const outstanding = { OWES_ME: BigInt(0), I_OWE: BigInt(0) };
  for (const debt of debts ?? []) outstanding[debt.type] += minorUnits(debt.amount) - minorUnits(debt.settledAmount);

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

  return (
    <ProtectedPage>
      <AppShell title="طلب و بدهی">
        <Ledger icon={HandCoins} title="دریافتنی‌ها و پرداختنی‌ها" action="ثبت طلب یا بدهی"
          count={debts?.length} empty="هنوز طلب یا بدهی‌ای ثبت نکرده‌ای."
          tools={<div className={styles.balances}>
            <div className={styles.split}>
              <div><span>طلب باقی‌مانده</span><strong>{formatTotal(outstanding.OWES_ME)} <small>{currency}</small></strong></div>
              <div><span>بدهی باقی‌مانده</span><strong>{formatTotal(outstanding.I_OWE)} <small>{currency}</small></strong></div>
            </div>
          </div>}
          form={<DataForm load={refresh} save={async () => {
            if (!accessToken || !personId) return;
            await api.createDebt(accessToken, { personId, type, amount, settledAmount: "0" });
            setAmount("");
          }}>
            <h2 className="text-xl font-black">ثبت طلب یا بدهی</h2>
            <select aria-label="شخص" className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" value={personId} onChange={(event) => setPersonId(event.target.value)}>
              {people.map((person) => <option key={String(person.id)} value={String(person.id)}>{String(person.name)}</option>)}
            </select>
            <select aria-label="نوع" className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" value={type} onChange={(event) => setType(event.target.value as "OWES_ME" | "I_OWE")}>
              <option value="OWES_ME">دیگران به من بدهکارند</option>
              <option value="I_OWE">من بدهکارم</option>
            </select>
            <NumericInput className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" aria-label="مبلغ" placeholder="مبلغ" required value={amount} onValueChange={setAmount} />
            {!personId && <Link className="block underline" href="/people">اول یک شخص اضافه کن</Link>}
            <button disabled={!personId} className="disabled:opacity-50 w-full rounded-2xl bg-[var(--brand)] px-4 py-3 font-bold text-white">ثبت بدهی</button>
          </DataForm>}>
          {debts && <SearchableList rows={debts} placeholder="جستجوی نام شخص" search={(item) => item.person.name}
            render={(item) => {
              const receivable = item.type === "OWES_ME";
              const value = minorUnits(item.amount) - minorUnits(item.settledAmount);
              const details = [receivable ? "دریافتنی" : "پرداختنی", statuses[item.status],
                item.dueDate && dueDateFormat.format(new Date(item.dueDate))];
              return <RecordRow key={item.id} icon={receivable ? ArrowDownLeft : ArrowUpRight}
                tone={receivable ? "green" : "coral"} name={item.person.name} details={details.filter(Boolean).join(" · ")}
                value={value > BigInt(0) ? formatTotal(value) + " " + currency : undefined} />;
            }} />}
        </Ledger>
      </AppShell>
    </ProtectedPage>
  );
}
