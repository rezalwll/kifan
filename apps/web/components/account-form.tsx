"use client";

import { useState } from "react";
import { useAuth } from "./auth-provider";
import { api } from "../lib/api";
import { DataForm } from "./data-form";
import styles from "./account-form.module.css";

const ready = async () => {};

export function AccountForm({ load = ready, onCreated }: {
  load?: () => Promise<void>;
  onCreated?: () => void;
}) {
  const { accessToken, user } = useAuth();
  const [name, setName] = useState("");
  const [initialBalance, setInitialBalance] = useState("");

  async function save() {
    if (!accessToken) return;
    if (!name.trim()) throw new Error("نام حساب رو وارد کن.");
    await api.createAccount(accessToken, {
      name: name.trim(),
      type: "WALLET",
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
          نام حساب
          <input required placeholder="مثلاً کارت روزمره" value={name}
            onChange={(event) => setName(event.target.value)} />
        </label>
        <label>
          موجودی اولیه
          <span>
            <input inputMode="numeric" placeholder="۰" aria-label="موجودی اولیه"
              value={initialBalance} onChange={(event) => setInitialBalance(event.target.value)} />
            <small>{user?.preferredCurrency === "RIAL" ? "ریال" : "تومان"}</small>
          </span>
        </label>
      </div>
      <button className={styles.save} type="submit">ثبت حساب</button>
    </DataForm>
  );
}
