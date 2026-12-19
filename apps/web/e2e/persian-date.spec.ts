import { expect, test } from "@playwright/test";
import { dayNumber } from "../lib/format";
import { persianDateInputValue, persianDateToIso } from "../lib/persian-date";

test("converts Persian input dates across Nowruz and rejects an invalid leap day", () => {
  expect(persianDateToIso("۱۴۰۳/۱۲/۳۰")).toBe("2025-03-20");
  expect(persianDateToIso("١٤٠٤/٠١/٠١")).toBe("2025-03-21");
  expect(persianDateToIso("۱۴۰۴/۱۲/۳۰")).toBeUndefined();
  expect(persianDateToIso("۱۴۰۵/۰۷/۳۱")).toBeUndefined();
  expect(persianDateInputValue(new Date("2025-03-20T00:00:00Z"))).toBe("1403/12/30");
});

test("groups transaction dates by Tehran civil midnight", () => {
  const before = dayNumber(new Date("2025-03-20T20:29:59Z"));
  const after = dayNumber(new Date("2025-03-20T20:30:00Z"));
  expect(before).toBe(Date.UTC(2025, 2, 20) / 86400000);
  expect(after).toBe(before + 1);
});

test("starts with the loan form on the right and saves a date chosen from the Persian calendar", async ({ page }) => {
  const user = { id: "reader", fullName: "کاربر نمونه", email: "reader@example.com", preferredCurrency: "TOMAN" };
  await page.clock.setFixedTime(new Date("2025-03-19T12:00:00Z"));
  await page.addInitScript((profile) => {
    localStorage.setItem("kifan-auth", JSON.stringify({ user: profile, accessToken: "test", refreshToken: "test" }));
  }, user);
  await page.route("**/api/auth/me", (route) => route.fulfill({ json: user }));
  await page.route("**/api/loans", (route) => route.request().method() === "POST"
    ? route.fulfill({ status: 201, json: {} }) : route.fulfill({ json: [] }));
  await page.goto("/loans");

  const form = page.locator("#ledger-editor");
  const list = page.getByRole("heading", { name: "وام‌ها و برنامه اقساط" });
  expect((await form.boundingBox())!.x).toBeGreaterThan((await list.boundingBox())!.x);
  await page.getByLabel("نام وام", { exact: true }).fill("وام نمونه");
  await page.getByLabel("اصل وام", { exact: false }).fill("۱۰۰۰");
  await page.getByLabel("مبلغ هر قسط", { exact: false }).fill("۱۰۰");
  const date = page.getByLabel("تاریخ شروع (شمسی)", { exact: true });
  await date.fill("۱۴۰۴/۱۲/۳۰");
  await page.getByRole("button", { name: "ثبت وام", exact: true }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText("تاریخ شمسی معتبر");

  await page.getByRole("button", { name: "باز کردن تقویم شمسی" }).click();
  const calendar = page.getByRole("dialog", { name: "انتخاب تاریخ شمسی" });
  await expect(calendar).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Enter");
  await expect(date).toHaveValue("۱۴۰۳/۱۲/۳۰");
  await expect(date).not.toHaveAttribute("aria-invalid", "true");
  const submitted = page.waitForRequest((request) => request.url().endsWith("/api/loans") && request.method() === "POST");
  await page.getByRole("button", { name: "ثبت وام", exact: true }).click();
  expect((await submitted).postDataJSON()).toMatchObject({ startDate: "2025-03-20", monthlyDueDay: 10, installmentCalendar: "PERSIAN" });
});
