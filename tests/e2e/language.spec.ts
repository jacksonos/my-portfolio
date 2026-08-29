import { expect, test } from "@playwright/test";

test("renders the Spanish locale", async ({ page }) => {
  await page.goto("/es");

  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByPlaceholder("pregúntame lo que quieras")).toBeVisible({
    timeout: 10_000,
  });
});

test("switches locale while preserving the current page", async ({ page }) => {
  await page.goto("/en");

  await page.locator("button").filter({ hasText: /^ES$/ }).click();
  await expect(page).toHaveURL(/\/es$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByPlaceholder("pregúntame lo que quieras")).toBeVisible({
    timeout: 10_000,
  });
});
