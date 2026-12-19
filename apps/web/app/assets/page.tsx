"use client";

import { NumericInput } from "../../components/numeric-input";
import { useCallback, useState } from "react";
import { Banknote, Bitcoin, Building2, Car, ChartNoAxesCombined, Coins, Gem, Landmark, Wallet } from "lucide-react";
import { DataForm } from "../../components/data-form";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { Ledger, RecordRow, SearchableList } from "../../components/ledger";
import { api, type Asset } from "../../lib/api";
import { currencyLabel, formatAmount, formatTotal, minorUnits } from "../../lib/format";
import styles from "../../components/ledger.module.css";

const percent = new Intl.NumberFormat("fa-IR", { style: "percent", maximumFractionDigits: 1 });
const types = {
  GOLD: { name: "طلا", icon: Coins, tone: "gold", unit: "گرم" },
  CASH: { name: "وجه نقد", icon: Banknote, tone: "green", unit: "واحد" },
  FOREIGN_CURRENCY: { name: "ارز", icon: Banknote, tone: "blue", unit: "واحد" },
  CRYPTO: { name: "رمزارز", icon: Bitcoin, tone: "gold", unit: "واحد" },
  STOCK: { name: "سهام", icon: ChartNoAxesCombined, tone: "green", unit: "سهم" },
  CAR: { name: "خودرو", icon: Car, tone: "blue", unit: "دستگاه" },
  PROPERTY: { name: "ملک", icon: Building2, tone: "violet", unit: "واحد" },
  BANK_DEPOSIT: { name: "سپرده بانکی", icon: Landmark, tone: "green", unit: "فقره" },
  OTHER: { name: "سایر", icon: Wallet, tone: "violet", unit: "عدد" },
} as const;

export default function AssetsPage() {
  const { accessToken, user } = useAuth();
  const [assets, setAssets] = useState<Asset[]>();
  const [name, setName] = useState("");
  const [type, setType] = useState<Asset["type"]>("OTHER");
  const [quantity, setQuantity] = useState("1");
  const [unit, setUnit] = useState("عدد");
  const [unitValue, setUnitValue] = useState("");
  const currency = currencyLabel[user?.preferredCurrency ?? "TOMAN"];
  const total = assets?.reduce((sum, item) => sum + minorUnits(item.totalValue), BigInt(0)) ?? BigInt(0);

  const refresh = useCallback(async () => {
    if (accessToken) setAssets(await api.assets(accessToken));
  }, [accessToken]);

  return (
    <ProtectedPage>
      <AppShell title="دارایی‌ها">
        <Ledger icon={Gem} title="سبد دارایی" action="افزودن دارایی" count={assets?.length}
          empty="برای مشاهدهٔ ارزش سبد، اولین دارایی را ثبت کن."
          tools={<div className={styles.balances}>
            <span>ارزش کل دارایی‌ها</span>
            <div><strong>{formatTotal(total)} <small>{currency}</small></strong></div>
          </div>}
          form={<DataForm load={refresh} save={async () => {
            if (!accessToken) return;
            await api.createAsset(accessToken, { type, name, quantity, unit, unitValue });
            setName("");
            setQuantity("1");
            setUnitValue("");
          }}>
            <h2>افزودن دارایی</h2>
            <label>نوع دارایی
              <select value={type} onChange={(event) => {
                const next = event.target.value as Asset["type"];
                setType(next);
                setUnit(types[next].unit);
              }}>
                {Object.entries(types).map(([id, item]) => <option key={id} value={id}>{item.name}</option>)}
              </select>
            </label>
            <label>نام دارایی
              <input required value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label>مقدار
                <NumericInput required inputMode="decimal" value={quantity} onValueChange={setQuantity} />
              </label>
              <label>واحد
                <input required value={unit} onChange={(event) => setUnit(event.target.value)} />
              </label>
            </div>
            <label>ارزش هر واحد ({currency})
              <NumericInput required placeholder="۰" value={unitValue} onValueChange={setUnitValue} />
            </label>
            <button>ثبت دارایی</button>
          </DataForm>}>
          {assets && <SearchableList rows={assets} placeholder="جستجو در نام یا نوع دارایی"
            search={(item) => item.name + " " + types[item.type].name}
            render={(item) => {
              const info = types[item.type];
              const share = total > BigInt(0) ? Number(minorUnits(item.totalValue)) / Number(total) : 0;
              return (
                <RecordRow key={item.id} icon={info.icon} tone={info.tone} name={item.name}
                  details={formatAmount(item.quantity) + " " + item.unit + " × " + formatAmount(item.unitValue) + " " + currency}
                  value={<>{formatAmount(item.totalValue)} {currency}
                    {total > BigInt(0) && <small className={styles.detail}>{percent.format(share)} از سبد</small>}
                  </>} />
              );
            }} />}
        </Ledger>
      </AppShell>
    </ProtectedPage>
  );
}
