"use client";

import { useCallback, useState } from "react";
import { useFormStatus } from "react-dom";
import { Target } from "lucide-react";
import { DataForm } from "../../components/data-form";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { Ledger, Progress, RecordRow } from "../../components/ledger";
import { currencyLabel, dueDateFormat, formatAmount, formatTotal, minorUnits } from "../../lib/format";
import { api, type Goal } from "../../lib/api";
import styles from "../../components/ledger.module.css";

const statuses = { ACTIVE: "فعال", COMPLETED: "انجام‌شده", CANCELLED: "لغوشده" };

function EditProgress({ goal, update }: { goal: Goal; update: (amount: string) => Promise<void> }) {
  const [amount, setAmount] = useState(goal.currentAmount);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  return (
    <details>
      <summary>به‌روزرسانی مبلغ پس‌انداز</summary>
      <form className={styles.inline} action={async () => {
        setMessage("");
        try {
          await update(amount);
          setError(false);
          setMessage("مبلغ پس‌انداز به‌روز شد.");
        } catch (failure) {
          setError(true);
          setMessage(failure instanceof Error ? failure.message : "به‌روزرسانی انجام نشد.");
        }
      }}>
        <label>
          کل پس‌انداز فعلی
          <input required inputMode="decimal" value={amount} onChange={(event) => {
            setAmount(event.target.value);
            setMessage("");
          }} />
        </label>
        <SaveProgress />
        {message && <p role={error ? "alert" : "status"}>{message}</p>}
      </form>
    </details>
  );
}

function SaveProgress() {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? "در حال ثبت…" : "ذخیره"}</button>;
}

export default function GoalsPage() {
  const { accessToken, user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>();
  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const currency = currencyLabel[user?.preferredCurrency ?? "TOMAN"];

  const refresh = useCallback(async () => {
    if (!accessToken) return;
    setGoals(await api.goals(accessToken));
  }, [accessToken]);

  return (
    <ProtectedPage>
      <AppShell title="اهداف مالی">
        <Ledger icon={Target} title="مسیر پس‌انداز" count={goals?.length} action="تعریف هدف"
          empty="هنوز هدف مالی تعریف نکرده‌ای." form={<DataForm load={refresh} save={async () => {
            if (!accessToken) return;
            await api.createGoal(accessToken, { name, targetAmount, targetDate: targetDate || undefined });
            setName("");
            setTargetAmount("");
            setTargetDate("");
          }}>
            <h2 className="text-xl font-black">تعریف هدف مالی</h2>
            <label>نام هدف
              <input required placeholder="مثلاً سفر تابستانی" value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            <label>مبلغ هدف ({currency})
              <input required inputMode="decimal" placeholder="۰" value={targetAmount} onChange={(event) => setTargetAmount(event.target.value)} />
            </label>
            <label>تاریخ هدف (اختیاری)
              <input type="date" value={targetDate} onChange={(event) => setTargetDate(event.target.value)} />
            </label>
            <button>ثبت هدف</button>
          </DataForm>}>
          {goals?.map((goal) => {
            const details = [statuses[goal.status], goal.targetDate && dueDateFormat.format(new Date(goal.targetDate))];
            const remaining = minorUnits(goal.targetAmount) - minorUnits(goal.currentAmount);
            return (
              <RecordRow key={goal.id} icon={Target} tone="violet" name={goal.name}
                details={details.filter(Boolean).join(" · ")} value={formatAmount(goal.targetAmount) + " " + currency}>
                <Progress label="پیشرفت پس‌انداز" value={Number(goal.currentAmount)} total={Number(goal.targetAmount)} />
                <div className={styles.facts}>
                  <span>{formatAmount(goal.currentAmount)} {currency} پس‌انداز</span>
                  {remaining > BigInt(0) && <span>{formatTotal(remaining)} {currency} تا هدف</span>}
                </div>
                {goal.status === "ACTIVE" && accessToken && <EditProgress goal={goal} update={async (amount) => {
                  const saved = await api.updateGoalProgress(accessToken, goal.id, amount);
                  setGoals((current) => current?.map((item) => item.id === saved.id ? saved : item));
                }} />}
              </RecordRow>
            );
          })}
        </Ledger>
      </AppShell>
    </ProtectedPage>
  );
}
