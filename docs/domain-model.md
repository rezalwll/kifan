# Domain model

Accounts group money by currency and type. Transactions move an integer amount into or out of an account and may reference a category or person. Debts, cheques, assets, goals, and loans keep their own lifecycle fields instead of overloading transaction categories.

Every aggregate is scoped by `userId`. Services perform ownership checks before update or deletion, and reports derive totals from the same scoped records. Currency conversion is intentionally outside the first contract: reports aggregate only values that share a declared currency.

Financial-policy fixtures document rounding, installment allocation, budget thresholds, due-date windows, and reserve calculations as executable examples.
