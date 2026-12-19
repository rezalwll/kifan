"use client";

import { PersianDateInput } from "../../components/persian-date-input";
import { persianDateToIso } from "../../lib/persian-date";
import { NumericInput } from "../../components/numeric-input";
import { useCallback, useState } from "react";
import { Target } from "lucide-react";
import { DataForm } from "../../components/data-form";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { EditAmount, Ledger, Progress, RecordRow } from "../../components/ledger";
import { currencyLabel, dueDateFormat, formatAmount, formatTotal, minorUnits } from "../../lib/format";
import { api, type Goal } from "../../lib/api";
import styles from "../../components/ledger.module.css";

const statuses = { ACTIVE: "فعال", COMPLETED: "انجام‌شده", CANCELLED: "لغوشده" };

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
            await api.createGoal(accessToken, { name, targetAmount, targetDate: persianDateToIso(targetDate) });
            setName("");
            setTargetAmount("");
            setTargetDate("");
          }}>
            <h2 className="text-xl font-black">تعریف هدف مالی</h2>
            <label>نام هدف
              <input required placeholder="مثلاً سفر تابستانی" value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            <label>مبلغ هدف ({currency})
              <NumericInput required placeholder="۰" value={targetAmount} onValueChange={setTargetAmount} />
            </label>
            <div className={styles.dateField}>
              <label htmlFor="goal-target-date">تاریخ هدف (شمسی، اختیاری)</label>
              <PersianDateInput id="goal-target-date" value={targetDate} onValueChange={setTargetDate} />
            </div>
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
                {goal.status === "ACTIVE" && accessToken && <EditAmount initial={goal.currentAmount}
                  title="به‌روزرسانی مبلغ پس‌انداز" label="کل پس‌انداز فعلی" update={async (amount) => {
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
