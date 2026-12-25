"use client";

import { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { TransactionForm } from "@/components/transaction-form";
import { Ledger } from "@/components/ledger";
import { TransactionList } from "@/components/transaction-list";
import type { Transaction } from "@/lib/api";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>();
  return (
    <Ledger form={<TransactionForm onTransactions={setTransactions} />} action="ثبت تراکنش"
      title="تاریخچه تراکنش‌ها" icon={ArrowLeftRight} count={transactions?.length}
      empty="هنوز تراکنشی ثبت نکرده‌ای">
      {transactions && <TransactionList rows={transactions} searchable />}
    </Ledger>
  );
}
