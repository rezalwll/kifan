const dayMs = 86_400_000;
const dayOfPersianMonth = new Intl.DateTimeFormat(
  'fa-IR-u-ca-persian-nu-latn',
  {
    day: 'numeric',
    timeZone: 'UTC',
  },
);

function persianMonthStart(day: number) {
  return day - Number(dayOfPersianMonth.format(day * dayMs)) + 1;
}

export function persianInstallmentDates(
  startDate: Date,
  dueDay: number,
  count: number,
) {
  const start = Math.floor(startDate.getTime() / dayMs);
  let month = persianMonthStart(start);
  const dates: Date[] = [];

  while (dates.length < count) {
    // Thirty-one days after the first always falls in the next Persian month.
    const next = persianMonthStart(month + 31);
    const due = Math.min(month + dueDay - 1, next - 1);
    if (due >= start) dates.push(new Date(due * dayMs));
    month = next;
  }
  return dates;
}

export function gregorianInstallmentDates(
  startDate: Date,
  dueDay: number,
  count: number,
) {
  const year = startDate.getUTCFullYear();
  const firstMonth =
    startDate.getUTCMonth() + (dueDay < startDate.getUTCDate() ? 1 : 0);
  return Array.from({ length: count }, (_, index) => {
    const month = firstMonth + index;
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    return new Date(Date.UTC(year, month, Math.min(lastDay, dueDay)));
  });
}
