"use client";

import { NumericInput } from "../../components/numeric-input";
import { useCallback, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Tags } from "lucide-react";
import { StarterCategories } from "../../components/starter-categories";
import { DataForm } from "../../components/data-form";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { EditAmount, Ledger, RecordRow, SearchableList, Progress } from "../../components/ledger";
import { api, type Category } from "../../lib/api";
import { currencyLabel, dayNumber, formatTotal, minorUnits } from "../../lib/format";
import { buildReport, byCategory } from "../../lib/report";
import styles from "../../components/ledger.module.css";

const labels = { EXPENSE: "هزینه", INCOME: "درآمد" };

export default function CategoriesPage() {
  const { accessToken, user } = useAuth();
  const [categories, setCategories] = useState<Category[]>();
  const [name, setName] = useState("");
  const [type, setType] = useState<Category["type"]>("EXPENSE");
  const [budget, setBudget] = useState("");
  const [spent, setSpent] = useState<Map<string, bigint> | null>(null);
  const preferred = user?.preferredCurrency ?? "TOMAN";
  const currency = currencyLabel[preferred];

  const refresh = useCallback(async () => {
    if (!accessToken) return;
    const items = await api.categories(accessToken);
    setCategories(items);
    if (!items.some((item) => item.type === "EXPENSE")) {
      setSpent(new Map());
      return;
    }
    try {
      const entries = (await api.transactions(accessToken)).filter((row) => row.account.currency === preferred);
      const month = buildReport(entries, "month", dayNumber(new Date()));
      setSpent(new Map(byCategory(month.rows, "EXPENSE").map((group) => [group.id, group.amount])));
    } catch {
      setSpent(null);
    }
  }, [accessToken, preferred]);

  return (
    <ProtectedPage>
      <AppShell title="دسته‌بندی‌ها">
        <Ledger icon={Tags} title="دسته‌ها و بودجه‌ها" action="افزودن دسته" count={categories?.length}
          empty="برای پیگیری هزینه و درآمد، دسته‌هایی مثل خرید یا حقوق بساز."
          form={<DataForm load={refresh} save={async () => {
            if (!accessToken) return;
            await api.createCategory(accessToken, {
              name, type, monthlyDefaultBudget: type === "EXPENSE" ? budget.trim() || undefined : undefined,
            });
            setName("");
            setBudget("");
          }}>
            <h2>افزودن دسته‌بندی</h2>
            {accessToken && <StarterCategories token={accessToken} onAdded={setCategories} />}
            <label>نوع
              <select value={type} onChange={(event) => setType(event.target.value as Category["type"])}>
                <option value="EXPENSE">هزینه</option>
                <option value="INCOME">درآمد</option>
              </select>
            </label>
            <label>نام دسته‌بندی
              <input required value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            {type === "EXPENSE" && <label>بودجه ماهانه ({currency})
              <NumericInput placeholder="اختیاری" value={budget} onValueChange={setBudget} />
            </label>}
            <button>ثبت دسته‌بندی</button>
          </DataForm>}>
          {categories && <SearchableList rows={categories} placeholder="جستجو در نام یا نوع دسته"
            search={(item) => item.name + " " + labels[item.type]}
            render={(item) => {
              const expense = item.type === "EXPENSE";
              const limit = expense && item.monthlyDefaultBudget ? minorUnits(item.monthlyDefaultBudget) : null;
              const amount = spent?.get(item.id) ?? BigInt(0);
              return (
                <RecordRow key={item.id} icon={expense ? ArrowUpRight : ArrowDownLeft} tone={expense ? "coral" : "green"}
                  name={item.name} details={labels[item.type] + (item.isActive ? "" : " · غیرفعال")}
                  value={limit !== null && <>بودجه {formatTotal(limit)} {currency}</>}>
                  {limit !== null && !spent && <p className={styles.detail}>اطلاعات هزینه‌های این ماه در دسترس نیست.</p>}
                  {limit !== null && spent && (
                    <>
                      <Progress budget label="مصرف بودجه این ماه" value={Number(amount)} total={Number(limit)} />
                      <div className={styles.facts}>
                        <span>{formatTotal(amount)} {currency} هزینه</span>
                        {amount > limit
                          ? <strong data-overdue="true">{formatTotal(amount - limit)} {currency} بیش از بودجه</strong>
                          : <span>{formatTotal(limit - amount)} {currency} باقی‌مانده</span>}
                      </div>
                    </>
                  )}
                  {expense && accessToken && <EditAmount optional initial={item.monthlyDefaultBudget ?? ""}
                    title={limit === null ? "تعیین بودجه" : "ویرایش بودجه"}
                    label={"بودجه ماهانه (" + currency + ") · برای حذف، خالی بگذار"}
                    update={async (amount) => {
                      const saved = await api.updateCategoryBudget(accessToken, item.id, amount.trim() || null);
                      setCategories((list) => list?.map((row) => row.id === saved.id ? saved : row));
                    }} />}
                </RecordRow>
              );
            }} />}
        </Ledger>
      </AppShell>
    </ProtectedPage>
  );
}
