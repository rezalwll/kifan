"use client";

import { NumericInput } from "./numeric-input";
import { useState } from "react";
import { useAuth } from "./auth-provider";
import { api, type Account } from "../lib/api";
import { accountTypeLabel } from "../lib/format";
import { DataForm } from "./data-form";
import styles from "./account-form.module.css";

const ready = async () => {};
const suggestions: Record<Account["type"], string> = {
  WALLET: "کیف پول روزانه",
  CARD: "کارت خرید",
  BANK_ACCOUNT: "حساب حقوق",
  CASH: "پول نقد",
  INVESTMENT: "حساب سرمایه‌گذاری",
  OTHER: "حساب شخصی",
};

export function AccountForm({ load = ready, onCreated }: {
  load?: () => Promise<void>;
  onCreated?: () => void;
}) {
  const { accessToken, user } = useAuth();
  const [type, setType] = useState<Account["type"]>("WALLET");
  const [name, setName] = useState("");
  const [initialBalance, setInitialBalance] = useState("");

  async function save() {
    if (!accessToken) return;
    if (!name.trim()) throw new Error("نام حساب رو وارد کن.");
    await api.createAccount(accessToken, {
      name: name.trim(),
      type,
      initialBalance: initialBalance.trim() || "0",
      currency: user?.preferredCurrency ?? "TOMAN",
    });
    setName("");
    setInitialBalance("");
    onCreated?.();
  }

  return (
    <DataForm load={load} save={save}>
      {!onCreated && <h2 className="text-xl font-black">افزودن حساب</h2>}
      <div className={styles.fields}>
        <label>
          نوع حساب
          <select value={type} onChange={(event) => setType(event.target.value as Account["type"])}>
            {Object.entries(accountTypeLabel).map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          نام حساب
          <input required placeholder={"مثلاً " + suggestions[type]} value={name}
            onChange={(event) => setName(event.target.value)} />
        </label>
        <label>
          موجودی اولیه
          <span>
            <NumericInput placeholder="۰" aria-label="موجودی اولیه"
              value={initialBalance} onValueChange={setInitialBalance} />
            <small>{user?.preferredCurrency === "RIAL" ? "ریال" : "تومان"}</small>
          </span>
        </label>
      </div>
      <button className={styles.save} type="submit">ثبت حساب</button>
    </DataForm>
  );
}
