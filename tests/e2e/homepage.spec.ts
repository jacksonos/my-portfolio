import { expect, test } from "@playwright/test";

test("homepage redirects to the default English locale", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveURL(/\/en$/);
});

test("loads the English portfolio homepage", async ({ page }) => {
  await page.goto("/en");

  await expect(page).toHaveTitle(/Michel.*Portfolio/i);
  await expect(page.getByPlaceholder("ask me anything")).toBeVisible({ timeout: 10_000 });
});

test("renders as a single non-scrolling terminal viewport", async ({ page }) => {
  await page.goto("/en");

  await expect(page.locator("#hero-chat")).toBeVisible();
  await expect(page.locator(".terminal-window")).toBeVisible();
  await expect(page.locator("main")).toHaveCount(1);

  const hasPageScroll = await page.evaluate(
    () => document.documentElement.scrollHeight > window.innerHeight,
  );
  expect(hasPageScroll).toBe(false);
});
