import { expect, test } from "@playwright/test";

test("theme toggle persists across reloads", async ({ page }) => {
  await page.goto("/en");

  const initial = await page.locator("html").getAttribute("data-theme");
  await page.getByRole("button", { name: "Switch theme" }).click();
  const afterToggle = await page.locator("html").getAttribute("data-theme");

  expect(afterToggle).not.toBe(initial);
  await page.reload();
  await expect.poll(() => page.locator("html").getAttribute("data-theme")).toBe(afterToggle);
});

test("theme persists across locale switches", async ({ page }) => {
  await page.goto("/en");

  const initial = await page.locator("html").getAttribute("data-theme");
  await page.getByRole("button", { name: "Switch theme" }).click();
  const afterToggle = await page.locator("html").getAttribute("data-theme");
  expect(afterToggle).not.toBe(initial);

  await page.locator("button").filter({ hasText: /^ES$/ }).click();
  await expect(page).toHaveURL(/\/es$/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", afterToggle!);

  await page.locator("button").filter({ hasText: /^EN$/ }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", afterToggle!);
});
