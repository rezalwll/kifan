import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("opens the sign-in flow from the landing page", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1, name: "کیفان" })).toBeVisible();
  await page.getByRole("link", { name: "ورود به حساب" }).click();

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { level: 1, name: "کیفان" })).toBeVisible();
  await expect(page.getByLabel("ایمیل")).toBeVisible();
  await expect(page.getByLabel("رمز عبور")).toBeVisible();
});

test("keeps the public entry points free of detectable accessibility violations", async ({
  page,
}) => {
  for (const route of ["/", "/login", "/register"]) {
    await page.goto(route, {
      timeout: 60_000,
      waitUntil: "domcontentloaded",
    });
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations, `${route} accessibility violations`).toEqual([]);
  }
});
