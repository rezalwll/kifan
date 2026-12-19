import { expect, test } from "@playwright/test";

const user = { id: "demo", fullName: "کاربر نمونه", email: "demo@example.com", preferredCurrency: "TOMAN" };
const account = { id: "wallet", name: "کیف پول", currency: "TOMAN", type: "WALLET", currentBalance: "0", isActive: true };

test("shows a Persian warning beside the invalid amount inside the quick entry dialog", async ({ page }) => {
  await page.addInitScript((profile) => {
    localStorage.setItem("kifan-auth", JSON.stringify({ user: profile, accessToken: "test", refreshToken: "test" }));
  }, user);
  await page.route("**/api/auth/me", (route) => route.fulfill({ json: user }));
  await page.route("**/api/reports/activity", (route) => route.fulfill({
    json: { asOf: new Date().toISOString(), accounts: [account], recent: [], flow: [] },
  }));
  await page.route("**/api/reports/overview", (route) => route.fulfill({ json: {} }));
  await page.route("**/api/accounts", (route) => route.fulfill({ json: [account] }));
  await page.route("**/api/categories", (route) => route.fulfill({ json: [] }));
  let writes = 0;
  await page.route("**/api/transactions", (route) => {
    writes++;
    expect(route.request().postDataJSON().amount).toBe("30000");
    return route.fulfill({ status: 201, json: {} });
  });

  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "ثبت تراکنش", exact: true }).click();
  const dialog = page.getByRole("dialog");
  const amount = dialog.getByLabel("مبلغ", { exact: true });
  const save = dialog.getByRole("button", { name: "ثبت تراکنش", exact: true });
  await save.click();
  await expect(dialog.getByRole("alert")).toHaveText("مبلغ را وارد کن.");
  await expect(amount).toBeFocused();
  await expect(amount).toHaveAccessibleDescription("مبلغ را وارد کن.");

  await amount.fill("۰");
  await save.click();
  await expect(dialog.getByRole("alert")).toContainText("عدد صحیح بزرگ‌تر از صفر");
  expect(writes).toBe(0);
  await amount.fill("۳۰۰۰۰");
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await expect(amount).not.toHaveAttribute("aria-invalid", "true");
  await save.click();
  await expect(dialog).toBeHidden();
  expect(writes).toBe(1);
});

test("localizes browser and server validation on sign-in", async ({ page }) => {
  await page.route("**/api/auth/login", (route) => route.fulfill({
    status: 400, json: { message: ["email must be an email"] },
  }));
  await page.goto("/login");
  const email = page.getByRole("textbox", { name: "ایمیل" });
  const button = page.getByRole("button", { name: "ورود", exact: true });
  await email.fill("invalid");
  await page.getByLabel("رمز عبور").fill("x");
  await button.click();
  await expect(email).toBeFocused();
  await expect(page.locator("form").getByRole("alert")).toHaveText("ایمیل را با قالب درست وارد کن.");
  await email.fill("demo@example.com");
  await button.click();
  await expect(page.locator("form").getByRole("alert")).toHaveText("اطلاعات واردشده را بررسی کن.");
});
