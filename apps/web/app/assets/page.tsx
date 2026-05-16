"use client";

import { useCallback, useEffect, useState } from "react";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { api } from "../../lib/api";

export default function AssetsPage() {
  const { accessToken } = useAuth();
  const [assets, setAssets] = useState<Array<Record<string, unknown>>>([]);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unitValue, setUnitValue] = useState("0");

  const refresh = useCallback(async () => {
    if (!accessToken) return;
    setAssets(await api.assets(accessToken));
  }, [accessToken]);

  useEffect(() => {
    const timer = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  return (
    <ProtectedPage>
      <AppShell title="دارایی‌ها">
        <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <form className="glass space-y-4 rounded-[1.75rem] p-5" onSubmit={async (event) => {
            event.preventDefault();
            if (!accessToken) return;
            await api.createAsset(accessToken, {
              type: "OTHER",
              name,
              quantity,
              unit: "عدد",
              unitValue,
              totalValue: String(Number(quantity) * Number(unitValue)),
            });
            setName("");
            setQuantity("1");
            setUnitValue("0");
            await refresh();
          }}>
            <h2 className="text-xl font-black">افزودن دارایی</h2>
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" placeholder="نام دارایی" value={name} onChange={(event) => setName(event.target.value)} />
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" placeholder="تعداد" value={quantity} onChange={(event) => setQuantity(event.target.value)} />
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" placeholder="ارزش هر واحد" value={unitValue} onChange={(event) => setUnitValue(event.target.value)} />
            <button className="w-full rounded-2xl bg-[var(--brand)] px-4 py-3 font-bold text-white">ثبت دارایی</button>
          </form>
          <div className="grid gap-4">
            {assets.map((asset) => (
              <article key={String(asset.id)} className="glass rounded-[1.75rem] p-5">
                <h3 className="text-xl font-bold">{String(asset.name)}</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">ارزش کل: {new Intl.NumberFormat("fa-IR").format(Number(asset.totalValue ?? 0))}</p>
              </article>
            ))}
          </div>
        </section>
      </AppShell>
    </ProtectedPage>
  );
}
