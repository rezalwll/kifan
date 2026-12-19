"use client";

import { useCallback, useState } from "react";
import { Banknote, CreditCard, Landmark, TrendingUp, Wallet } from "lucide-react";
import { AccountForm } from "../../components/account-form";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { Ledger, RecordRow, SearchableList } from "../../components/ledger";
import { accountTypeLabel, currencyLabel, formatAmount, formatTotal, minorUnits } from "../../lib/format";
import { api, type Account } from "../../lib/api";
import styles from "../../components/ledger.module.css";

const icons = {
  CASH: Banknote,
  BANK_ACCOUNT: Landmark,
  CARD: CreditCard,
  WALLET: Wallet,
  INVESTMENT: TrendingUp,
  OTHER: Wallet,
};

export default function AccountsPage() {
  const { accessToken } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>();
  const refresh = useCallback(async () => {
    if (!accessToken) return;
    setAccounts(await api.accounts(accessToken));
  }, [accessToken]);

  const balances = new Map<Account["currency"], bigint>();
  for (const account of accounts ?? []) {
    if (!account.isActive) continue;
    balances.set(account.currency, (balances.get(account.currency) ?? BigInt(0)) + minorUnits(account.currentBalance));
  }

  return (
    <ProtectedPage>
      <AppShell title="حساب‌ها">
        <Ledger form={<AccountForm load={refresh} />} action="افزودن حساب" title="موجودی حساب‌ها"
          icon={Wallet} count={accounts?.length} empty="هنوز حسابی اضافه نکرده‌ای."
          tools={balances.size > 0 && (
            <div className={styles.balances}>
              <span>موجودی کل حساب‌های فعال</span>
              <div>{Array.from(balances, ([currency, value]) => (
                <strong key={currency}><bdi dir="ltr">{formatTotal(value)}</bdi> <small>{currencyLabel[currency]}</small></strong>
              ))}</div>
            </div>
          )}>
          {accounts && <SearchableList rows={accounts} placeholder="جستجوی حساب‌ها"
            search={(account) => account.name + " " + accountTypeLabel[account.type]}
            render={(account) => <RecordRow key={account.id} icon={icons[account.type]} name={account.name}
              tone={account.isActive ? "green" : "blue"}
              details={accountTypeLabel[account.type] + (account.isActive ? "" : " · غیرفعال")}
              value={<><bdi dir="ltr">{formatAmount(account.currentBalance)}</bdi> {currencyLabel[account.currency]}</>} />}
          />}
        </Ledger>
      </AppShell>
    </ProtectedPage>
  );
}
