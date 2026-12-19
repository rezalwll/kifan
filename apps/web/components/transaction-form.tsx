"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { api, type Account, type Category, type Transaction } from "../lib/api";
import { useAuth } from "./auth-provider";
import { DataForm } from "./data-form";
import styles from "./transaction-form.module.css";

export function TransactionForm({ onTransactions, onCreated }: {
  onTransactions?: (rows: Transaction[]) => void;
  onCreated?: () => void;
}) {
  const { accessToken, user } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [type, setType] = useState<"EXPENSE" | "INCOME">("EXPENSE");
  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const currency = user?.preferredCurrency;
  const quickEntry = Boolean(onCreated);

  const refresh = useCallback(async () => {
    if (!accessToken) return;
    const [allAccounts, nextCategories, transactions] = await Promise.all([
      api.accounts(accessToken),
      api.categories(accessToken),
      onTransactions ? api.transactions(accessToken) : undefined,
    ]);
    const available = quickEntry ? allAccounts.filter((item) => item.currency === currency) : allAccounts;
    setAccounts(available);
    setCategories(nextCategories);
    if (transactions) onTransactions?.(transactions);
    setAccountId((current) => available.some((item) => item.id === current)
      ? current : String(available[0]?.id ?? ""));
  }, [accessToken, currency, quickEntry, onTransactions]);

  async function save() {
    if (!accessToken) return;
    await api.createTransaction(accessToken, {
      type,
      amount,
      date: new Date().toISOString(),
      accountId,
      categoryId: categoryId || undefined,
      description,
    });
    setAmount("");
    setDescription("");
    onCreated?.();
  }

  const account = accounts.find((item) => item.id === accountId);

  return (
    <DataForm load={refresh} save={save}>
      {!quickEntry && <h2 className="text-xl font-black">ثبت سریع تراکنش</h2>}
      <div className={styles.form}>
        <div className={styles.toggle} role="group" aria-label="نوع تراکنش">
          <button type="button" aria-pressed={type === "EXPENSE"} onClick={() => {
            setType("EXPENSE");
            setCategoryId("");
          }}>
            <ArrowUpRight size={18} />هزینه
          </button>
          <button type="button" aria-pressed={type === "INCOME"} onClick={() => {
            setType("INCOME");
            setCategoryId("");
          }}>
            <ArrowDownLeft size={18} />درآمد
          </button>
        </div>
        <label>
          مبلغ ({account?.currency === "RIAL" ? "ریال" : "تومان"})
          <input aria-label="مبلغ" placeholder="۰" required inputMode="numeric"
            value={amount} onChange={(event) => setAmount(event.target.value)} />
        </label>
        <label>
          حساب
          <select required value={accountId} onChange={(event) => setAccountId(event.target.value)}>
            {accounts.map((item) => (
              <option key={String(item.id)} value={String(item.id)}>{String(item.name)}</option>
            ))}
          </select>
        </label>
        <label>
          دسته‌بندی
          <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
            <option value="">بدون دسته‌بندی</option>
            {categories.filter((item) => item.type === type && item.isActive !== false).map((item) => (
              <option key={String(item.id)} value={String(item.id)}>{String(item.name)}</option>
            ))}
          </select>
        </label>
        <label>
          شرح
          <input placeholder="اختیاری" value={description}
            onChange={(event) => setDescription(event.target.value)} />
        </label>
        {!accountId && <Link className="underline" href="/accounts">اول یک حساب بساز</Link>}
        <button type="submit" disabled={!accountId}>ثبت تراکنش</button>
      </div>
    </DataForm>
  );
}
