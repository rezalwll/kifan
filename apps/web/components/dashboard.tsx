"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  ArrowDownLeft, ArrowLeft, ArrowLeftRight, ArrowUpRight, CalendarClock,
  ChevronLeft, Coins, Eye, EyeOff, HandCoins, Landmark, Plus, Scale,
  Wallet, WalletCards, X,
} from "lucide-react";
import type { Activity } from "../lib/api";
import { formatAmount, iranTimeZone, persianLocale } from "../lib/format";
import { useAuth } from "./auth-provider";
import { AccountForm } from "./account-form";
import { TransactionForm } from "./transaction-form";
import { CashflowChart } from "./cashflow-chart";
import styles from "./dashboard.module.css";

const breakdown = [
  { key: "ارزش_دارایی", label: "ارزش دارایی‌ها", icon: Coins, tone: "gold", href: "/assets" },
  { key: "طلب", label: "طلب‌ها", icon: HandCoins, tone: "green", href: "/debts" },
  { key: "بدهی", label: "بدهی‌ها", icon: Landmark, tone: "coral", href: "/debts" },
  { key: "اقساط_باقی‌مانده", label: "اقساط باقی‌مانده", icon: CalendarClock, tone: "purple", href: "/loans" },
  { key: "ارزش_خالص", label: "ارزش خالص", icon: Scale, tone: "blue", href: "/reports" },
] as const;

const transactionKinds = {
  EXPENSE: { icon: ArrowUpRight, label: "هزینه", tone: "coral", sign: "−" },
  INCOME: { icon: ArrowDownLeft, label: "درآمد", tone: "green", sign: "+" },
  TRANSFER: { icon: ArrowLeftRight, label: "انتقال", tone: "blue", sign: "" },
};

const shortDate = new Intl.DateTimeFormat(persianLocale, { dateStyle: "long", timeZone: iranTimeZone });

type DashboardProps = {
  totals: Record<string, number | string>;
  activity: Activity;
  refresh: () => void;
};

export function Dashboard({ totals, activity, refresh }: DashboardProps) {
  const { user } = useAuth();
  const [hidden, setHidden] = useState(false);
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const currency = user?.preferredCurrency === "RIAL" ? "ریال" : "تومان";
  const { accounts, recent } = activity;

  function money(value: number | string, sign = "") {
    if (hidden) return <span aria-label="مبلغ پنهان">•••••</span>;
    return <><bdi dir="ltr">{sign}{formatAmount(value)}</bdi>{" "}<small>{currency}</small></>;
  }

  return (
    <div className={`${styles.grid} motion-enter`}>
      <section className={styles.balance} aria-label="مانده حساب‌ها">
        <div className={styles.balanceTitle}>
          <Wallet size={21} />
          <h2>موجودی کل</h2>
          <button type="button" aria-label={hidden ? "نمایش مبالغ" : "پنهان کردن مبالغ"}
            onClick={() => setHidden(!hidden)}>
            {hidden ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        <p className={styles.amount}>{money(totals.موجودی_کل)}</p>
        <Link href="/accounts" className={styles.accountsLink}>
          {accounts.length ? formatAmount(accounts.length) + " حساب" : "حساب‌های من"}
          <ChevronLeft size={16} />
        </Link>
        <div className={styles.inOut}>
          <div>
            <span><ArrowDownLeft size={17} />کل درآمد</span>
            <p>{money(totals.درآمد)}</p>
          </div>
          <div>
            <span><ArrowUpRight size={17} />کل هزینه</span>
            <p>{money(totals.هزینه)}</p>
          </div>
        </div>
      </section>

      <CashflowChart activity={activity} currency={currency} hidden={hidden} />

      <section className={styles.finances}>
        <div className={styles.heading}>
          <h2>وضعیت مالی</h2>
          <Link href="/reports">گزارش‌ها <ArrowLeft size={16} /></Link>
        </div>
        {breakdown.map(({ key, label, icon: Icon, tone, href }) => (
          <Link href={href} key={key} className={styles.row}>
            <span className={styles[tone]}><Icon size={19} /></span>
            <span>{label}</span>
            <strong>{money(totals[key])}</strong>
            <ChevronLeft size={15} />
          </Link>
        ))}
      </section>

      {accounts.length === 0 ? (
        <section className={styles.welcome}>
          <div className={styles.intro}>
            <div>
              <h2>اولین حسابت رو بساز</h2>
              <p>با موجودی فعلی کارت یا کیف پولت شروع کن، بعد می‌تونی درآمد و هزینه‌هات رو ثبت کنی</p>
            </div>
            <Image src="/landing/wallet.webp" width={156} height={156} alt="" unoptimized />
          </div>
          {notice ? <p role="status">حساب ثبت شد، در حال به‌روزرسانی…</p> :
            <AccountForm onCreated={() => {
              setNotice("حساب با موفقیت ثبت شد");
              refresh();
            }} />}
        </section>
      ) : (
        <section className={styles.recent}>
          <div className={styles.heading}>
            <h2>آخرین تراکنش‌ها</h2>
            <button type="button" className={styles.primary} onClick={() => {
              setEditing(true);
              dialog.current?.showModal();
            }}>
              <Plus size={17} />ثبت تراکنش
            </button>
          </div>
          <dialog ref={dialog} className={`${styles.modal} motion-dialog`} aria-labelledby="quick-entry"
            onClose={() => setEditing(false)}>
            <div className={styles.heading}>
              <h2 id="quick-entry">ثبت تراکنش</h2>
              <button type="button" aria-label="بستن" onClick={() => dialog.current?.close()}><X size={21} /></button>
            </div>
            {editing && <TransactionForm onCreated={() => {
              setNotice("تراکنش با موفقیت ثبت شد");
              dialog.current?.close();
              refresh();
            }} />}
          </dialog>
          {notice && <p role="status" className={styles.success}>{notice}</p>}
          {recent.length === 0 ? (
            <div className={styles.empty}>
              <Image src="/landing/receipt.webp" width={72} height={72} alt="" unoptimized />
              <h3>اولین تراکنشت رو ثبت کن</h3>
              <p>با یک خرید روزانه یا واریز حقوق شروع کن</p>
            </div>
          ) : (
            <>
              {recent.map((entry) => {
                const { icon: Icon, tone, label, sign } = transactionKinds[entry.type];
                return (
                  <div className={styles.row} key={entry.id}>
                    <span className={styles[tone]}><Icon size={20} /></span>
                    <div className={styles.details}>
                      <b>{entry.description || entry.category?.name || label}</b>
                      <span>{entry.account.name} · {shortDate.format(new Date(entry.date))}</span>
                    </div>
                    <strong data-type={entry.type}>{money(entry.amount, sign)}</strong>
                  </div>
                );
              })}
              <Link className={styles.more} href="/transactions">همه تراکنش‌ها <ArrowLeft size={16} /></Link>
            </>
          )}
        </section>
      )}

      {accounts.length > 0 && (
        <section className={styles.accounts}>
          <div className={styles.heading}>
            <h2>حساب‌های من</h2>
            <Link href="/accounts">مدیریت حساب‌ها <ArrowLeft size={16} /></Link>
          </div>
          <div className={styles.accountList}>
            {accounts.map((account) => (
              <Link href="/accounts" key={account.id} className={styles.row}>
                <span className={styles.green}><WalletCards size={20} /></span>
                <span>{account.name}</span>
                <strong>{money(account.currentBalance)}</strong>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
