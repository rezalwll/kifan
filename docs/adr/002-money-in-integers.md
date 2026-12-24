# ADR 002: Store money as integers

Status: accepted.

Amounts are represented in the smallest supported business unit as safe integers. Floating-point arithmetic is not used for persisted balances, installment totals, or report aggregation.

Rounding happens at an explicit boundary and is covered by reviewed fixtures. Currency metadata stays beside each account so values from unlike currencies are not silently combined.
