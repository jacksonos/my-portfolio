import { expect, test } from "@playwright/test";

test("answers a suggested question through the AI chat experience", async ({ page }) => {
  await page.goto("/en");

  const question = page.getByRole("button", { name: "What's your tech stack?" });
  await expect(question).toBeVisible();
  await question.click();

  await expect(page.locator("#hero-chat")).toContainText("What's your tech stack?");
  await expect(page.locator("#hero-chat")).toContainText("assistant [ai]");
});

test("submits a custom question", async ({ page }) => {
  await page.goto("/en");

  const input = page.getByPlaceholder("ask me anything");
  await expect(input).toBeVisible();
  await input.fill("your experience");
  await input.press("Enter");

  await expect(page.locator("#hero-chat")).toContainText("your experience");
  await expect(page.locator("#hero-chat")).toContainText("assistant [ai]");
});
