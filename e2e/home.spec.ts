import { test, expect } from "@playwright/test"

// Smoke test: proves Playwright boots the Next.js dev server and renders pages.
test("landing page renders brand and primary navigation", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("link", { name: "My Boilerplate" })).toBeVisible()
  await expect(page.getByRole("link", { name: "Get started" })).toBeVisible()
})

test("landing page footer links navigate to kitchen-sink pages", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("link", { name: "Dashboard", exact: true }).click()
  await expect(page).toHaveURL(/\/dashboard/)
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
})