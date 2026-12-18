import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("keeps the start button painted and stationary throughout hover", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const start = page.getByRole("link", { name: "شروع با پولیوا" });
  const appearance = () => start.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      image: style.backgroundImage,
      opaque: style.backgroundColor !== "rgba(0, 0, 0, 0)",
      rect: element.getBoundingClientRect().toJSON(),
    };
  });
  const initial = await appearance();
  expect(initial.opaque).toBe(true);
  await start.hover();
  expect(await appearance()).toEqual(initial);
  await start.evaluate((element) => Promise.all(element.getAnimations().map((a) => a.finished)));
  expect(await appearance()).toEqual(initial);
  await page.mouse.move(0, 0);
  expect(await appearance()).toEqual(initial);
});

test("opens the sign-in flow from the landing page", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1, name: "پولیوا" })).toBeVisible();
  await page.getByRole("link", { name: "ورود به حساب" }).click();

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { level: 1, name: "پولیوا" })).toBeVisible();
  await expect(page.getByLabel("ایمیل")).toBeVisible();
  await expect(page.getByLabel("رمز عبور")).toBeVisible();
});

test("tries the sample account and opens registration on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("link", { name: "چطور کار می‌کنه؟" }).click();
  await expect(page).toHaveURL(/#how$/);

  const balance = page.locator("output");
  await expect(balance).toHaveText("۴۸٬۶۰۰٬۰۰۰ تومان");
  const purchase = page.getByRole("checkbox", { name: /خرید روزانه/ });
  await purchase.check();
  await expect(balance).toHaveText("۴۸٬۲۵۰٬۰۰۰ تومان");
  await page.getByRole("checkbox", { name: /واریز حقوق/ }).check();
  await expect(balance).toHaveText("۷۳٬۲۵۰٬۰۰۰ تومان");
  await purchase.uncheck();
  await expect(balance).toHaveText("۷۳٬۶۰۰٬۰۰۰ تومان");

  await page.getByRole("link", { name: "شروع با پولیوا" }).click();
  await expect(page).toHaveURL(/\/register$/);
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
