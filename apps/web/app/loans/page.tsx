"use client";

import { useCallback, useState } from "react";
import { CalendarClock, Landmark } from "lucide-react";
import { DataForm } from "../../components/data-form";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { Ledger, Progress, RecordRow } from "../../components/ledger";
import { currencyLabel, dayNumber, dueDateFormat, formatAmount, formatTotal, minorUnits } from "../../lib/format";
import { api, type Loan } from "../../lib/api";
import styles from "../../components/ledger.module.css";

const statuses = { ACTIVE: "فعال", PAID: "تسویه‌شده", CANCELLED: "لغوشده" };

export default function LoansPage() {
  const { accessToken, user } = useAuth();
  const [loans, setLoans] = useState<Loan[]>();
  const [name, setName] = useState("");
  const [principalAmount, setPrincipalAmount] = useState("");
  const [installmentAmount, setInstallmentAmount] = useState("");

  const [count, setCount] = useState("12");
  const [day, setDay] = useState("10");
  const [startDate, setStartDate] = useState("");
  const currency = currencyLabel[user?.preferredCurrency ?? "TOMAN"];
  const today = dayNumber(new Date()) * 86400000;
  const nextPayment = loans?.flatMap((loan) => loan.status === "ACTIVE"
    ? loan.installments.filter((item) => item.status !== "PAID").map((item) => ({ ...item, loan: loan.name }))
    : []).sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];

  const refresh = useCallback(async () => {
    if (!accessToken) return;
    setLoans(await api.loans(accessToken));
  }, [accessToken]);

  return (
    <ProtectedPage>
      <AppShell title="وام‌ها">
        <Ledger icon={Landmark} title="وام‌ها و برنامه اقساط" count={loans?.length} action="ثبت وام"
          empty="هنوز وامی ثبت نکرده‌ای."
          tools={nextPayment && (
            <div className={styles.balances}>
              <span><CalendarClock size={17} />{new Date(nextPayment.dueDate).getTime() < today
                ? "قدیمی‌ترین قسط معوق" : "نزدیک‌ترین سررسید قسط"}</span>
              <div><strong>{formatAmount(nextPayment.amount)} <small>{currency}</small></strong></div>
              <span>{nextPayment.loan} · {dueDateFormat.format(new Date(nextPayment.dueDate))}</span>
            </div>
          )}
          form={<DataForm load={refresh} save={async () => {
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
            <label>نام وام
              <input required placeholder="مثلاً وام مسکن" value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            <label>اصل وام ({currency})
              <input required inputMode="decimal" placeholder="۰" value={principalAmount} onChange={(event) => setPrincipalAmount(event.target.value)} />
            </label>
            <label>مبلغ هر قسط ({currency})
              <input required inputMode="decimal" placeholder="۰" value={installmentAmount} onChange={(event) => setInstallmentAmount(event.target.value)} />
            </label>
            <label>تاریخ شروع
              <input value={startDate} onChange={(e) => setStartDate(e.target.value)} type="date" required />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label>تعداد اقساط<input type="number" min="1" max="1200" required value={count} onChange={(e) => setCount(e.target.value)} /></label>
              <label>روز ماه میلادی<input type="number" min="1" max="31" required value={day} onChange={(e) => setDay(e.target.value)} /></label>
            </div>
            <button>ثبت وام</button>
          </DataForm>}>
          {loans?.map((loan) => {
            const unpaid = loan.installments.filter((item) => item.status !== "PAID");
            const paid = loan.installments.length - unpaid.length;
            const remaining = unpaid.reduce((sum, item) => sum + minorUnits(item.amount), BigInt(0));
            const value = loan.status === "ACTIVE" ? (
              <span>{formatTotal(remaining)} {currency}<small className={styles.detail}>مانده اقساط</small></span>
            ) : undefined;
            return (
              <RecordRow key={loan.id} icon={Landmark} tone="blue" name={loan.name} value={value}
                details={statuses[loan.status] + " · اصل وام " + formatAmount(loan.principalAmount) + " " + currency}>
                <Progress label="پیشرفت بازپرداخت" value={paid} total={loan.installments.length} />
                <div className={styles.facts}>
                  <span>{formatAmount(paid)} از {formatAmount(loan.installments.length)} قسط پرداخت‌شده</span>
                </div>
                {loan.installments.length > 0 && (
                  <details>
                    <summary>برنامه اقساط</summary>
                    <ol className={styles.schedule}>
                      {loan.installments.map((item) => {
                        const overdue = loan.status === "ACTIVE" && item.status !== "PAID" &&
                          (item.status === "OVERDUE" || new Date(item.dueDate).getTime() < today);
                        return (
                          <li key={item.id}>
                            <span>قسط {formatAmount(item.installmentNumber)} · {dueDateFormat.format(new Date(item.dueDate))}</span>
                            <span>{formatAmount(item.amount)} {currency}</span>
                            <strong data-overdue={overdue}>{item.status === "PAID" ? "پرداخت‌شده" :
                              loan.status === "CANCELLED" ? "لغوشده" : overdue ? "معوق" : "در انتظار پرداخت"}</strong>
                          </li>
                        );
                      })}
                    </ol>
                  </details>
                )}
              </RecordRow>
            );
          })}
        </Ledger>
      </AppShell>
    </ProtectedPage>
  );
}
