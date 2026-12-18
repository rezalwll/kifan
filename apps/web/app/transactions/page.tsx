"use client";

import { useState } from "react";
import { TransactionForm } from "../../components/transaction-form";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { formatAmount } from "../../lib/format";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Array<Record<string, unknown>>>([]);
  return (
    <ProtectedPage>
      <AppShell title="تراکنش‌ها">
        <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <TransactionForm onTransactions={setTransactions} />
          <div className="grid content-start gap-4">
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
