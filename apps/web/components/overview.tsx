"use client";

import { useEffect, useState } from "react";
import { useAuth } from "./auth-provider";
import { api, type Activity } from "../lib/api";
import { Dashboard } from "./dashboard";
import { formatAmount } from "../lib/format";

export function Overview({ dashboard = false }: { dashboard?: boolean }) {
  const { accessToken, user } = useAuth();
  const [overview, setOverview] = useState<Record<string, number | string>>();
  const [activity, setActivity] = useState<Activity>();
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    queueMicrotask(async () => {
      if (!active) return;
      try {
        const [data, details] = await Promise.all([
          api.overview(accessToken),
          dashboard ? api.activity(accessToken) : undefined,
        ]);
        if (active) {
          setOverview(data);
          setActivity(details);
          setFailed(false);
        }
      } catch {
        if (active) setFailed(true);
      }
    });
    return () => { active = false; };
  }, [accessToken, revision, dashboard]);

  if (failed) return (
    <p className="glass rounded-2xl p-4" role="alert">
      دریافت گزارش انجام نشد. <button type="button" className="underline" onClick={() => {
        setFailed(false);
        setRevision((n) => n + 1);
      }}>تلاش دوباره</button>
    </p>
  );
  if (!overview) return <p role="status">در حال دریافت گزارش…</p>;
  if (activity) return (
    <Dashboard
      totals={overview}
      activity={activity}
      refresh={() => setRevision((n) => n + 1)}
    />
  );

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Object.entries(overview).map(([label, value]) => (
        <article key={label} className="glass rounded-[1.75rem] p-5">
          <p className="text-sm text-[var(--muted)]">{label.replaceAll("_", " ")}</p>
          <p className="mt-3 text-2xl font-extrabold wrap-anywhere">
            {formatAmount(value)} {user?.preferredCurrency === "RIAL" ? "ریال" : "تومان"}
          </p>
        </article>
      ))}
    </section>
  );
}
