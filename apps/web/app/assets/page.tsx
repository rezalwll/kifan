"use client";

import { useCallback, useState } from "react";
import { DataForm } from "../../components/data-form";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { formatAmount } from "../../lib/format";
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

  return (
    <ProtectedPage>
      <AppShell title="دارایی‌ها">
        <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <DataForm load={refresh} save={async () => {
            if (!accessToken) return;
            await api.createAsset(accessToken, {
              type: "OTHER",
              name,
              quantity,
              unit: "عدد",
              unitValue,
            });
            setName("");
            setQuantity("1");
            setUnitValue("0");
          }}>
            <h2 className="text-xl font-black">افزودن دارایی</h2>
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" aria-label="نام دارایی" placeholder="نام دارایی" required value={name} onChange={(event) => setName(event.target.value)} />
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" aria-label="تعداد" placeholder="تعداد" required value={quantity} onChange={(event) => setQuantity(event.target.value)} />
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" aria-label="ارزش هر واحد" placeholder="ارزش هر واحد" required inputMode="numeric" value={unitValue} onChange={(event) => setUnitValue(event.target.value)} />
            <button className="w-full rounded-2xl bg-[var(--brand)] px-4 py-3 font-bold text-white">ثبت دارایی</button>
          </DataForm>
          <div className="grid gap-4">
            {assets.map((asset) => (
              <article key={String(asset.id)} className="glass rounded-[1.75rem] p-5">
                <h3 className="text-xl font-bold">{String(asset.name)}</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">ارزش کل: {formatAmount(asset.totalValue)}</p>
              </article>
            ))}
          </div>
        </section>
      </AppShell>
    </ProtectedPage>
  );
}
