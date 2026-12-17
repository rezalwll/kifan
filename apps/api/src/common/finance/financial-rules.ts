export type BudgetState = 'healthy' | 'watch' | 'exceeded';
export type DueState = 'overdue' | 'due-soon' | 'scheduled';

export function roundToMinorUnit(amount: number, minorUnit: number): number {
  if (
    !Number.isFinite(amount) ||
    !Number.isInteger(minorUnit) ||
    minorUnit <= 0
  ) {
    throw new Error('amount and minor unit must be valid');
  }

  return Math.round(amount / minorUnit) * minorUnit;
}

export function allocateInstallments(
  principal: number,
  count: number,
): number[] {
  if (
    !Number.isSafeInteger(principal) ||
    principal < 0 ||
    !Number.isInteger(count) ||
    count < 1
  ) {
    throw new Error('principal and installment count must be valid integers');
  }

  const base = Math.floor(principal / count);
  const remainder = principal % count;
  return Array.from(
    { length: count },
    (_, index) => base + (index < remainder ? 1 : 0),
  );
}

export function classifyBudget(
  budget: number,
  spent: number,
  warningRatio = 0.8,
): BudgetState {
  if (
    ![budget, spent, warningRatio].every(Number.isFinite) ||
    budget <= 0 ||
    spent < 0 ||
    warningRatio <= 0 ||
    warningRatio >= 1
  ) {
    throw new Error('budget inputs are outside their supported range');
  }

  const ratio = spent / budget;
  if (ratio > 1) return 'exceeded';
  if (ratio >= warningRatio) return 'watch';
  return 'healthy';
}

export function classifyDueDate(
  today: string,
  dueDate: string,
  warningDays = 7,
): DueState {
  function isDate(date: string) {
    return (
      /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      Number.isFinite(Date.parse(date)) &&
      new Date(date).toISOString().slice(0, 10) === date
    );
  }
  if (!isDate(today) || !isDate(dueDate) || !Number.isInteger(warningDays))
    throw new Error('due date inputs must be valid');
  const start = Date.parse(`${today}T00:00:00Z`);
  const due = Date.parse(`${dueDate}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(due) || warningDays < 0) {
    throw new Error('due date inputs must be valid');
  }

  const days = Math.round((due - start) / 86_400_000);
  if (days < 0) return 'overdue';
  if (days <= warningDays) return 'due-soon';
  return 'scheduled';
}

export function reserveMonths(
  liquidBalance: number,
  monthlyOutflow: number,
): number {
  if (
    ![liquidBalance, monthlyOutflow].every(Number.isFinite) ||
    liquidBalance < 0 ||
    monthlyOutflow <= 0
  ) {
    throw new Error('reserve inputs must be positive');
  }

  return Math.floor((liquidBalance / monthlyOutflow) * 10) / 10;
}
