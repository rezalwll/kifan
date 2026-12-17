"use client";

import { useEffect, useState } from "react";
import { useAuth } from "./auth-provider";
import { api } from "../lib/api";
import { formatAmount } from "../lib/format";

export function Overview() {
  const { accessToken, user } = useAuth();
  const [overview, setOverview] = useState<Record<string, number | string>>();
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    queueMicrotask(async () => {
      if (!active) return;
      try {
        const data = await api.overview(accessToken);
        if (active) {
          setOverview(data);
          setFailed(false);
        }
      } catch {
        if (active) setFailed(true);
      }
    });
    return () => { active = false; };
  }, [accessToken, revision]);

  if (failed) return (
    <p className="glass rounded-2xl p-4" role="alert">
      دریافت گزارش انجام نشد. <button type="button" className="underline" onClick={() => {
        setFailed(false);
        setRevision((n) => n + 1);
      }}>تلاش دوباره</button>
    </p>
  );
  if (!overview) return <p role="status">در حال دریافت گزارش…</p>;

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
