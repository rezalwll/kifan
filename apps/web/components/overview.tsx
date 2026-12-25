"use client";

import { useEffect, useState } from "react";
import { useAuth } from "./auth-provider";
import { api, type Account, type Activity, type Transaction } from "../lib/api";
import { FormNotice } from "./form-notice";
import { Dashboard } from "./dashboard";
import { LoadingIndicator } from "./loading-indicator";
import { Reports } from "./reports";

export function Overview({ dashboard = false }: { dashboard?: boolean }) {
  const { accessToken } = useAuth();
  const [overview, setOverview] = useState<Record<string, number | string>>();
  const [activity, setActivity] = useState<Activity>();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    queueMicrotask(async () => {
      if (!active) return;
      try {
        const [data, details, entries, wallets] = await Promise.all([
          api.overview(accessToken),
          dashboard ? api.activity(accessToken) : undefined,
          dashboard ? undefined : api.transactions(accessToken),
          dashboard ? undefined : api.accounts(accessToken),
        ]);
        if (active) {
          setOverview(data);
          setActivity(details);
          if (entries) setTransactions(entries);
          if (wallets) setAccounts(wallets);
          setFailed(false);
        }
      } catch {
        if (active) setFailed(true);
      }
    });
    return () => { active = false; };
  }, [accessToken, revision, dashboard]);

  if (failed) return (
    <FormNotice>
      دریافت گزارش انجام نشد <button type="button" className="underline" onClick={() => {
        setFailed(false);
        setRevision((n) => n + 1);
      }}>تلاش دوباره</button>
    </FormNotice>
  );
  if (!overview) {
    return <LoadingIndicator label={dashboard ? "در حال دریافت اطلاعات داشبورد" : "در حال دریافت گزارش‌ها"} />;
  }
  if (activity) return (
    <Dashboard
      totals={overview}
      activity={activity}
      refresh={() => setRevision((n) => n + 1)}
    />
  );

  return <Reports totals={overview} transactions={transactions} accounts={accounts} />;
}
