"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { DataForm } from "../../components/data-form";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { formatAmount } from "../../lib/format";
import { api } from "../../lib/api";

export default function TransactionsPage() {
  const { accessToken } = useAuth();
  const [transactions, setTransactions] = useState<Array<Record<string, unknown>>>([]);
  const [accounts, setAccounts] = useState<Array<Record<string, unknown>>>([]);
  const [categories, setCategories] = useState<Array<Record<string, unknown>>>([]);
  const [type, setType] = useState<"EXPENSE" | "INCOME">("EXPENSE");
  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");

  const refresh = useCallback(async () => {
    if (!accessToken) return;
    const [nextTransactions, nextAccounts, nextCategories] = await Promise.all([
      api.transactions(accessToken),
      api.accounts(accessToken),
      api.categories(accessToken),
    ]);
    setTransactions(nextTransactions);
    setAccounts(nextAccounts);
    setCategories(nextCategories);
    if (nextAccounts[0]?.id) setAccountId((current) => current || String(nextAccounts[0]?.id));
  }, [accessToken]);

  return (
    <ProtectedPage>
      <AppShell title="تراکنش‌ها">
        <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <DataForm load={refresh} save={async () => {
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
            }}
          >
            <h2 className="text-xl font-black">ثبت سریع تراکنش</h2>
            <select aria-label="نوع"
              className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none"
              value={type}
              onChange={(event) => { setType(event.target.value as "EXPENSE" | "INCOME"); setCategoryId(""); }}
            >
              <option value="EXPENSE">هزینه</option>
              <option value="INCOME">درآمد</option>
            </select>
            <input
              className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none"
              aria-label="مبلغ" placeholder="مبلغ" required inputMode="numeric"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
            <select aria-label="حساب"
              className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none"
              value={accountId}
              onChange={(event) => setAccountId(event.target.value)}
            >
              {accounts.map((account) => (
                <option key={String(account.id)} value={String(account.id)}>
                  {String(account.name)}
                </option>
              ))}
            </select>
            <select aria-label="دسته‌بندی"
              className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              <option value="">بدون دسته‌بندی</option>
              {categories.filter((category) => category.type === type).map((category) => (
                <option key={String(category.id)} value={String(category.id)}>
                  {String(category.name)}
                </option>
              ))}
            </select>
            <input
              className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none"
              aria-label="شرح" placeholder="شرح"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            {!accountId && <Link className="block underline" href="/accounts">اول یک حساب بساز</Link>}
            <button disabled={!accountId} className="disabled:opacity-50 w-full rounded-2xl bg-[var(--brand)] px-4 py-3 font-bold text-white">
              ثبت تراکنش
            </button>
          </DataForm>
          <div className="grid gap-4">
            {transactions.map((transaction) => (
              <article key={String(transaction.id)} className="glass rounded-[1.75rem] p-5">
                <h3 className="text-xl font-bold">
                  {transaction.type === "TRANSFER" ? "انتقال" : transaction.type === "INCOME" ? "درآمد" : "هزینه"}
                </h3>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  مبلغ: {formatAmount(transaction.amount)}
                </p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  شرح: {String(transaction.description ?? "بدون توضیح")}
                </p>
              </article>
            ))}
          </div>
        </section>
      </AppShell>
    </ProtectedPage>
  );
}
