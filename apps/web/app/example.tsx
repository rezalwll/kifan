"use client";

import { useState } from "react";
import styles from "./page.module.css";

const transactions = [
  { title: "خرید روزانه", amount: -350_000 },
  { title: "واریز حقوق", amount: 25_000_000 },
];

const format = new Intl.NumberFormat("fa-IR");

export function Example() {
  const [selected, setSelected] = useState<number[]>([]);
  const balance = selected.reduce((total, index) => total + transactions[index].amount, 48_600_000);

  return (
    <div className={styles.example}>
      <p>موجودی حساب نمونه</p>
      <output aria-live="polite">{format.format(balance)} تومان</output>
      <p>برای تغییر موجودی، تراکنش‌ها رو انتخاب کن.</p>
      {transactions.map(({ title, amount }, index) => (
        <label key={title}>
          <input
            type="checkbox"
            checked={selected.includes(index)}
            onChange={(event) => {
              setSelected(event.target.checked
                ? [...selected, index]
                : selected.filter((item) => item !== index));
            }}
          />
          {title}
          <span dir="ltr">{amount > 0 ? "+" : "−"}{format.format(Math.abs(amount))}</span>
        </label>
      ))}
    </div>
  );
}
