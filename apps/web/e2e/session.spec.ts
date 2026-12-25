import { expect, test } from "@playwright/test";

const user = { id: "demo", fullName: "کاربر نمونه", email: "demo@example.com", preferredCurrency: "TOMAN" };
const session = { accessToken: "old-access", refreshToken: "old-refresh", user };

test.beforeEach(async ({ page }) => {
  await page.addInitScript((stored) => {
    localStorage.setItem("kifan-auth", JSON.stringify(stored));
  }, session);
});

test("clears a rejected session before loading private data", async ({ page }) => {
  let reports = 0;
  await page.route("**/api/**", (route) => {
    if (route.request().url().includes("/reports/")) reports++;
    return route.fulfill({ status: 401, json: {} });
  });
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);
  expect(await page.evaluate(() => localStorage.getItem("kifan-auth"))).toBeNull();
  expect(reports).toBe(0);
});

for (const { width, height, menu } of [
  { width: 1280, height: 800, menu: "بخش‌های پولیوا" },
  { width: 375, height: 812, menu: "دسترسی سریع" },
]) {
  test(`keeps navigation in place while reports load at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.route("**/api/auth/me", (route) => route.fulfill({ json: user }));
    await page.route("**/api/accounts", (route) => route.fulfill({ json: [] }));
    await page.route("**/api/transactions", (route) => route.fulfill({ json: [] }));
    const report = Promise.withResolvers<void>();
    await page.route("**/api/reports/overview", async (route) => {
      await report.promise;
      await route.fulfill({ json: {} });
    });

    await page.goto("/accounts");
    await expect(page.getByText("هنوز حسابی اضافه نکرده‌ای")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const navigation = page.getByRole("navigation", { name: menu });
    const link = navigation.getByRole("link", { name: "گزارش‌ها" });
    const original = await link.evaluateHandle((element) => element);
    const position = await navigation.boundingBox();
    try {
      await link.click();
      await expect(page.getByRole("heading", { name: "گزارش‌ها", level: 1 })).toBeVisible();
      const loading = page.getByRole("status");
      await expect(loading).toHaveText("در حال دریافت گزارش‌ها");
      const indicator = await loading.evaluate((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        const page = document.body.getBoundingClientRect();
        return {
          centerOffsetX: x + width / 2 - (page.x + page.width / 2),
          centerOffsetY: y + height / 2 - window.innerHeight / 2,
          size: style.width,
          backdrop: style.backdropFilter,
        };
      });
      expect(Math.abs(indicator.centerOffsetX)).toBeLessThan(1);
      expect(Math.abs(indicator.centerOffsetY)).toBeLessThan(1);
      expect(indicator.size).toBe("32px");
      expect(indicator.backdrop).toBe("none");
      await expect(link).toHaveAttribute("aria-current", "page");
      expect(await original.evaluate((element) => element.isConnected)).toBe(true);
      expect(await navigation.boundingBox()).toEqual(position);
    } finally {
      report.resolve();
    }

    await expect(page.getByRole("heading", { name: "نمای مالی کلی" })).toBeVisible();
    await expect(page.getByRole("status")).toHaveCount(0);
    expect(await navigation.boundingBox()).toEqual(position);
  });
}

test("renews once, retries a failed report and logs out on the server", async ({ page }) => {
  let renewals = 0;
  let reports = 0;
  const next = { ...session, accessToken: "new-access", refreshToken: "new-refresh" };
  await page.route("**/api/auth/me", (route) => route.fulfill({ status: 401, json: {} }));
  await page.route("**/api/auth/refresh", (route) => {
    renewals++;
    return route.fulfill({ json: next });
  });
  await page.route("**/api/auth/logout", (route) => route.fulfill({ json: {} }));
  await page.route("**/api/reports/activity", (route) => route.fulfill({
    json: { asOf: new Date().toISOString(), accounts: [], recent: [], flow: [] },
  }));
  await page.route("**/api/reports/overview", (route) => {
    expect(route.request().headers().authorization).toBe("Bearer new-access");
    reports++;
    return reports === 1
      ? route.fulfill({ status: 503, json: {} })
      : route.fulfill({ json: { درآمد: 500 } });
  });
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "تلاش دوباره" }).click();
  await expect(page.getByText("۵۰۰ تومان")).toBeVisible();
  expect(renewals).toBe(1);
  const logout = page.waitForRequest("**/api/auth/logout");
  await page.getByRole("button", { name: "خروج" }).click();
  expect((await logout).postDataJSON()).toEqual({ refreshToken: "new-refresh" });
  await expect(page).toHaveURL(/\/login$/);
});

test("retains the input after a failed save and prevents duplicate writes", async ({ page }) => {
  await page.route("**/api/auth/me", (route) => route.fulfill({ json: user }));
  let writes = 0;
  await page.route("**/api/accounts", async (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: [] });
    writes++;
    await route.fulfill({ status: 400, json: { message: "مبلغ معتبر نیست" } });
  });
  await page.goto("/accounts");
  await page.getByLabel("نام حساب").fill("آزمایشی");
  await page.getByLabel("موجودی اولیه").fill("X");
  await page.getByRole("button", { name: "ثبت حساب" }).evaluate((button) => {
    (button as HTMLButtonElement).click();
    (button as HTMLButtonElement).click();
  });
  await expect(page.locator("form").getByRole("alert")).toHaveText("مبلغ معتبر نیست");
  await expect(page.getByLabel("نام حساب")).toHaveValue("آزمایشی");
  expect(writes).toBe(1);
});

test("formats the balance as it is typed, keeps the caret in place, and submits ungrouped digits", async ({ page }) => {
  await page.route("**/api/auth/me", (route) => route.fulfill({ json: user }));
  await page.route("**/api/accounts", (route) => route.request().method() === "POST"
    ? route.fulfill({ status: 201, json: {} }) : route.fulfill({ json: [] }));
  await page.goto("/accounts");
  await page.getByLabel("نام حساب").fill("آزمایشی");
  const balance = page.getByLabel("موجودی اولیه");
  await balance.pressSequentially("10000000");
  await expect(balance).toHaveValue("۱۰٬۰۰۰٬۰۰۰");

  await balance.evaluate((input: HTMLInputElement) => input.setSelectionRange(3, 3));
  await balance.press("Backspace");
  await expect(balance).toHaveValue("۱٬۰۰۰٬۰۰۰");
  await balance.pressSequentially("2");
  await expect(balance).toHaveValue("۱۲٬۰۰۰٬۰۰۰");

  await balance.fill("−٩,٠٠٧,١٩٩,٢٥٤,٧٤٠,٩٩٣");
  await expect(balance).toHaveValue("−۹٬۰۰۷٬۱۹۹٬۲۵۴٬۷۴۰٬۹۹۳");
  const posted = page.waitForRequest((request) => request.url().endsWith("/api/accounts") && request.method() === "POST");
  await page.getByRole("button", { name: "ثبت حساب" }).click();
  expect((await posted).postDataJSON().initialBalance).toBe("-9007199254740993");
  await expect(balance).toHaveValue("");
});
