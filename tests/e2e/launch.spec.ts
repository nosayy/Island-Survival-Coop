import { expect, test } from "@playwright/test";

test("loads the game shell and renders the world canvas", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Island Survival Co-op");
  await expect(page.locator("#game-root canvas")).toBeVisible();
  await expect(page.getByText("Development build")).toBeVisible();
});
