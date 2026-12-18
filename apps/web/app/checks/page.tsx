"use client";

import { useCallback, useState } from "react";
import { CalendarClock, ReceiptText } from "lucide-react";
import { DataForm } from "../../components/data-form";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { Ledger, RecordRow, SearchableList } from "../../components/ledger";
import { currencyLabel, dayNumber, dueDateFormat, formatAmount } from "../../lib/format";
import { api, type Check } from "../../lib/api";
import styles from "../../components/ledger.module.css";

const statuses = { PENDING: "در انتظار وصول", CLEARED: "وصول‌شده", BOUNCED: "برگشتی", CANCELLED: "لغوشده", TRANSFERRED: "واگذارشده" };

export default function ChecksPage() {
  const { accessToken, user } = useAuth();
  const [checks, setChecks] = useState<Check[]>();
  const [amount, setAmount] = useState("");
  const [checkNumber, setCheckNumber] = useState("");
  const [bankName, setBankName] = useState("");

  const [dueDate, setDueDate] = useState("");
  const [type, setType] = useState("ISSUED");
  const currency = currencyLabel[user?.preferredCurrency ?? "TOMAN"];
  const today = dayNumber(new Date()) * 86400000;
  const next = checks?.filter((item) => item.status === "PENDING").sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];

  const refresh = useCallback(async () => {
    if (!accessToken) return;
    setChecks(await api.checks(accessToken));
  }, [accessToken]);

  return (
    <ProtectedPage>
      <AppShell title="چک‌ها">
        <Ledger icon={ReceiptText} title="دفتر چک‌ها" action="ثبت چک" count={checks?.length}
          empty="هنوز چکی ثبت نکرده‌ای."
          tools={next && <div className={styles.balances}>
            <span><CalendarClock size={17} />{new Date(next.dueDate).getTime() < today ? "قدیمی‌ترین چک معوق" : "نزدیک‌ترین سررسید چک"}</span>
            <div><strong>{formatAmount(next.amount)} <small>{currency}</small></strong></div>
            <span>{next.bankName} · {dueDateFormat.format(new Date(next.dueDate))}</span>
          </div>}
          form={<DataForm load={refresh} save={async () => {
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
          </DataForm>}>
          {checks && <SearchableList rows={checks} placeholder="جستجوی بانک، شماره یا نام شخص"
            search={(item) => [item.bankName, item.checkNumber, item.person?.name].join(" ")}
            render={(item) => {
              const overdue = item.status === "PENDING" && new Date(item.dueDate).getTime() < today;
              const details = [item.type === "ISSUED" ? "پرداختی" : "دریافتی", overdue ? "معوق" : statuses[item.status],
                dueDateFormat.format(new Date(item.dueDate)), item.person?.name];
              return <RecordRow key={item.id} icon={ReceiptText} tone={overdue || item.status === "BOUNCED" ? "coral" : "gold"}
                name={item.bankName + " · " + item.checkNumber} details={details.filter(Boolean).join(" · ")}
                value={formatAmount(item.amount) + " " + currency} />;
            }} />}
        </Ledger>
      </AppShell>
    </ProtectedPage>
  );
}
