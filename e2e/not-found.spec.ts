import { test, expect } from "@playwright/test"

// Smoke test: an unmatched URL renders the custom root not-found page.
test("bogus URL renders the custom 404 page", async ({ page }) => {
  const response = await page.goto("/this-route-does-not-exist")
  expect(response?.status()).toBe(404)
  await expect(page.getByText(/404 — Page not found/)).toBeVisible()
  await page.getByRole("link", { name: "Back to home" }).click()
  await expect(page).toHaveURL(/\/$/)
})
