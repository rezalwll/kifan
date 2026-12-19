"use client";

import { PersianDateInput } from "../../components/persian-date-input";
import { persianDateToIso } from "../../lib/persian-date";
import { NumericInput } from "../../components/numeric-input";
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
            const date = persianDateToIso(startDate);
            if (!date) throw new Error("تاریخ شمسی معتبر وارد کن.");
            await api.createLoan(accessToken, {
              name,
              principalAmount,
              installmentAmount,
              numberOfInstallments: Number(count),
              startDate: date,
              monthlyDueDay: Number(day),
              installmentCalendar: "PERSIAN",
              status: "ACTIVE",
            });
            setName("");
            setPrincipalAmount("");
            setInstallmentAmount("");
            setStartDate("");
          }}>
            <h2 className="text-xl font-black">ثبت وام</h2>
            <label>نام وام
              <input required placeholder="مثلاً وام مسکن" value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            <label>اصل وام ({currency})
              <NumericInput required placeholder="۰" value={principalAmount} onValueChange={setPrincipalAmount} />
            </label>
            <label>مبلغ هر قسط ({currency})
              <NumericInput required placeholder="۰" value={installmentAmount} onValueChange={setInstallmentAmount} />
            </label>
            <div className={styles.dateField}>
              <label htmlFor="loan-start-date">تاریخ شروع (شمسی)</label>
              <PersianDateInput id="loan-start-date" value={startDate} onValueChange={setStartDate} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label>تعداد اقساط<NumericInput range={{ min: 1, max: 1200 }} required value={count} onValueChange={setCount} /></label>
              <label>روز سررسید قسط
                <NumericInput aria-describedby="loan-due-day-hint" range={{ min: 1, max: 31 }} required value={day} onValueChange={setDay} />
                <small className={styles.fieldHint} id="loan-due-day-hint">روز ماه شمسی</small>
              </label>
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
