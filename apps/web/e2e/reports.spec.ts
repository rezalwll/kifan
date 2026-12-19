import { expect, test } from "@playwright/test";
import { buildReport } from "../lib/report";
import type { Transaction } from "../lib/api";

const user = { id: "reader", fullName: "کاربر نمونه", email: "reader@example.com", preferredCurrency: "TOMAN" };
const now = new Date("2026-03-19T12:00:00");
const accounts = [
  { id: "wallet", name: "کیف پول روزانه", currency: "TOMAN", type: "WALLET", currentBalance: "9500", isActive: true },
  { id: "bank", name: "حساب ریالی", currency: "RIAL", type: "BANK_ACCOUNT", currentBalance: "27000", isActive: true },
];

function daysAgo(days: number) {
  const date = new Date(now);
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

const transactions = [
  { id: "a", type: "EXPENSE", description: "خرید میوه", amount: "2500", date: daysAgo(0),
    account: accounts[0], category: { id: "food", name: "خوراک" }, toAccount: null },
  { id: "b", type: "EXPENSE", description: "بلیط قطار", amount: "3750", date: daysAgo(9),
    account: accounts[0], category: { id: "travel", name: "سفر" }, toAccount: null },
  { id: "c", type: "EXPENSE", description: "کرایه تاکسی", amount: "30000", date: daysAgo(1),
    account: accounts[1], category: { id: "travel", name: "سفر" }, toAccount: null },
  { id: "d", type: "TRANSFER", description: "انتقال پس‌انداز", amount: "5000", date: daysAgo(0),
    account: accounts[0], category: null, toAccount: { name: "حساب پس‌انداز" } },
  { id: "prior", type: "EXPENSE", description: "خرید قبلی", amount: "1000", date: daysAgo(40),
    account: accounts[0], category: null, toAccount: null },
];

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(now);
  await page.addInitScript((profile) => {
    localStorage.setItem("kifan-auth", JSON.stringify({ user: profile, accessToken: "test", refreshToken: "test" }));
  }, user);
  await page.route("**/api/auth/me", (route) => route.fulfill({ json: user }));
  await page.route("**/api/reports/overview", (route) => route.fulfill({ json: { موجودی_کل: 9500, هزینه: 6250 } }));
  await page.route("**/api/accounts", (route) => route.fulfill({ json: accounts }));
  await page.route("**/api/categories", (route) => route.fulfill({ json: [] }));
  await page.route("**/api/transactions", (route) => route.fulfill({ json: transactions }));
});

test("drills into reports and keeps currencies and transfers out of the wrong totals", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/reports");
  await expect(page.getByRole("heading", { name: "روند درآمد و هزینه" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "خرید میوه" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "بلیط قطار" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "کرایه تاکسی" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "انتقال پس‌انداز" })).toHaveCount(0);
  await expect(page.getByText("۶٬۲۵۰", { exact: true })).toBeVisible();
  await expect(page.getByText("+۵٬۲۵۰", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: /خوراک.*۴۰/ }).click();
  await expect(page.getByRole("heading", { name: "بلیط قطار" })).toHaveCount(0);
  await page.getByRole("button", { name: "۷ روز", exact: true }).click();
  const point = page.getByRole("button", { name: /هزینه ۲٬۵۰۰ تومان/ });
  await point.focus();
  await point.press("Enter");
  await expect(point).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "تراکنش‌های این بازه" }).click();
  await expect(page).toHaveURL(/#report-entries$/);
  await expect(page.getByRole("heading", { name: "خرید میوه" })).toBeVisible();

  await page.getByLabel("حساب گزارش").selectOption("bank");
  await expect(page.getByRole("heading", { name: "کرایه تاکسی" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "خرید میوه" })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test("searches transaction amounts in Persian digits and filters transfers", async ({ page }) => {
  await page.goto("/transactions");
  const search = page.getByRole("searchbox", { name: "جستجوی تراکنش‌ها" });
  await search.fill("۲٬۵۰۰");
  await expect(page.getByRole("heading", { name: "خرید میوه" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "بلیط قطار" })).toHaveCount(0);
  await search.clear();
  await page.getByLabel("فیلتر نوع تراکنش").selectOption("TRANSFER");
  await expect(page.getByRole("heading", { name: "انتقال پس‌انداز" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "خرید میوه" })).toHaveCount(0);
});

test("keeps the chart mode and intersects the period with a category in either order", async ({ page }) => {
  await page.goto("/reports");
  await page.getByRole("button", { name: "ماه شمسی" }).click();
  const bars = page.getByRole("button", { name: "نمودار ستونی" });
  await bars.click();
  const next = page.getByRole("button", { name: "ماه بعد" });
  await expect(next).toBeDisabled();
  await page.getByRole("button", { name: "ماه قبل" }).click();
  await expect(bars).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: "خرید قبلی" })).toBeVisible();
  await next.click();

  const point = page.getByRole("button", { name: /هزینه ۲٬۵۰۰ تومان/ });
  const food = page.getByRole("button", { name: /خوراک.*٪/ });
  await point.click();
  await food.click();
  await expect(point).toHaveAttribute("aria-pressed", "true");
  await expect(food).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("option", { name: "انتقال", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "حذف فیلتر بازه" }).click();
  await expect(food).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: /هزینه ۳٬۷۵۰ تومان/ }).click();
  await expect(page.getByText("تراکنشی پیدا نشد.")).toBeVisible();
  await page.locator("#report-entries").getByRole("button", { name: "خوراک" }).click();
  await expect(page.getByRole("heading", { name: "بلیط قطار" })).toBeVisible();
});

test("counts only this Persian month's expenses in the budget currency", async ({ page }) => {
  await page.route("**/api/categories", (route) => route.fulfill({ json: [
    { id: "travel", type: "EXPENSE", name: "سفر", isActive: true, monthlyDefaultBudget: "3000" },
  ] }));
  await page.route("**/api/transactions", (route) => route.fulfill({ json: [
    ...transactions, { ...transactions[1], id: "old", date: daysAgo(40) },
  ] }));
  await page.goto("/categories");
  await expect(page.getByText("۷۵۰ تومان بیش از بودجه")).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "۱۲۵٪");
});

test("crosses Nowruz and compares the same part of a leap Esfand", () => {
  const day = (iso: string) => Date.parse(iso + "T00:00:00Z") / 86400000;
  const today = day("2025-03-23");
  const current = buildReport([], "month", today);
  expect(current.start).toBe(day("2025-03-21"));
  expect(current.previousStart).toBe(day("2025-02-19"));
  expect(current.previousEnd).toBe(day("2025-02-21"));
  const esfand = buildReport([], "month", today, current.start - 1);
  expect(esfand.end - esfand.start + 1).toBe(30);
  expect(esfand.next).toBe(current.start);
});

test("ignores old transfers and future entries in the all-time trend without rounding amounts", () => {
  const today = Date.UTC(2026, 2, 19) / 86400000;
  const entry: Transaction = {
    id: "cash", type: "INCOME", account: { id: "a", currency: "TOMAN", name: "نقد" },
    amount: "9007199254740993.25", date: "2026-03-18T12:00:00", description: null, category: null, toAccount: null,
  };
  const report = buildReport([
    { ...entry, id: "move", type: "TRANSFER", date: "2022-01-01T12:00:00" },
    entry,
    { ...entry, id: "later", date: "2026-03-20T12:00:00" },
  ], 0, today);
  expect(report.start).toBe(today - 6);
  expect(report.totals.INCOME).toBe(BigInt("900719925474099325"));
  expect(report.rows).toEqual([entry]);
});
